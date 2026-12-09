/**
 * Lectura y escritura de los parámetros de reportes en la URL.
 * Query: ?tab=&mascota=&vacuna=&desde=&hasta=&dias=30|60|90
 * La validación de filtros se delega al esquema de A1 (`parsearFiltrosReporte`).
 */
import { parsearFiltrosReporte } from "@/lib/validacion/reportes";
import type { FiltrosReporte } from "@/types/dominio";
import type { DiasProximas, MetaInforme, ParametrosReporte, TipoInforme } from "./tipos";

export const INFORMES: MetaInforme[] = [
  {
    id: "historial",
    titulo: "Historial",
    descripcion: "Todas las vacunas aplicadas por mascota, con veterinario, próxima dosis y estado.",
    filtros: { mascota: true, vacuna: true, fechas: true, dias: false },
  },
  {
    id: "faltantes",
    titulo: "Faltantes",
    descripcion: "Vacunas obligatorias que le faltan a cada mascota según su especie y edad.",
    filtros: { mascota: true, vacuna: true, fechas: false, dias: false },
  },
  {
    id: "proximas",
    titulo: "Próximas",
    descripcion: "Dosis que tocan en los próximos 30, 60 o 90 días, de todas tus mascotas.",
    filtros: { mascota: true, vacuna: true, fechas: false, dias: true },
  },
  {
    id: "vencidas",
    titulo: "Vencidas",
    descripcion: "Vacunas atrasadas con sus días de atraso, las más atrasadas primero.",
    filtros: { mascota: true, vacuna: true, fechas: true, dias: false },
  },
  {
    id: "cumplimiento",
    titulo: "Cumplimiento",
    descripcion: "Porcentaje del esquema obligatorio que cada mascota tiene al día.",
    filtros: { mascota: true, vacuna: false, fechas: false, dias: false },
  },
  {
    id: "gastos",
    titulo: "Gastos",
    descripcion: "Total gastado en vacunas por mascota, por mes y por año.",
    filtros: { mascota: true, vacuna: true, fechas: true, dias: false },
  },
  {
    id: "veterinarias",
    titulo: "Veterinarias",
    descripcion: "Cantidad de vacunas aplicadas en cada veterinaria o clínica.",
    filtros: { mascota: true, vacuna: true, fechas: true, dias: false },
  },
];

export const TAB_POR_DEFECTO: TipoInforme = "historial";
export const DIAS_POR_DEFECTO: DiasProximas = 30;
export const OPCIONES_DIAS: DiasProximas[] = [30, 60, 90];

export function esTipoInforme(valor: unknown): valor is TipoInforme {
  return typeof valor === "string" && INFORMES.some((i) => i.id === valor);
}

export function metaInforme(tab: TipoInforme): MetaInforme {
  return INFORMES.find((i) => i.id === tab)!;
}

export type EntradaParametros =
  | URLSearchParams
  | Record<string, string | string[] | undefined>;

function leer(entrada: EntradaParametros, clave: string): string | undefined {
  if (entrada instanceof URLSearchParams) return entrada.get(clave) ?? undefined;
  const v = entrada[clave];
  return Array.isArray(v) ? v[0] : v;
}

/**
 * Convierte los parámetros de la URL en pestaña + filtros validados.
 * Tolerante: valores inválidos se descartan (pestaña → historial, días → 30)
 * y los errores de filtros se devuelven como mensajes para mostrarlos.
 */
export function parsearParametrosReporte(entrada: EntradaParametros): ParametrosReporte {
  const tabCrudo = leer(entrada, "tab");
  const tab = esTipoInforme(tabCrudo) ? tabCrudo : TAB_POR_DEFECTO;

  const diasNum = Number(leer(entrada, "dias"));
  const dias = (OPCIONES_DIAS as number[]).includes(diasNum)
    ? (diasNum as DiasProximas)
    : DIAS_POR_DEFECTO;

  const { filtros, errores } = parsearFiltrosReporte({
    mascotaId: leer(entrada, "mascota"),
    vacunaId: leer(entrada, "vacuna"),
    desde: leer(entrada, "desde"),
    hasta: leer(entrada, "hasta"),
  });

  return { tab, filtros, dias, errores: Object.values(errores ?? {}).flat() };
}

/**
 * Arma el query string (sin "?") para los parámetros dados. Omite valores vacíos
 * y `dias` cuando es el valor por defecto, para URLs cortas y legibles.
 */
export function construirQuery(p: {
  tab: TipoInforme;
  filtros: FiltrosReporte;
  dias?: DiasProximas;
}): string {
  const q = new URLSearchParams();
  q.set("tab", p.tab);
  if (p.filtros.mascotaId) q.set("mascota", p.filtros.mascotaId);
  if (p.filtros.vacunaId) q.set("vacuna", p.filtros.vacunaId);
  if (p.filtros.desde) q.set("desde", p.filtros.desde);
  if (p.filtros.hasta) q.set("hasta", p.filtros.hasta);
  if (p.dias && p.dias !== DIAS_POR_DEFECTO) q.set("dias", String(p.dias));
  return q.toString();
}
