/**
 * Lectura y escritura de los parámetros de reportes en la URL.
 * Query: ?mascota=<uuid>&periodo=todo|12m|anio|anio-anterior
 * La validación del id de mascota se delega al esquema de A1 (`parsearFiltrosReporte`).
 */
import { sumarMeses } from "@/lib/dominio/fechas";
import { parsearFiltrosReporte } from "@/lib/validacion/reportes";
import type { FechaISO } from "@/types/dominio";
import type { ParametrosReporte, Periodo, Rango } from "./tipos";

export const PERIODOS: { id: Periodo; etiqueta: string }[] = [
  { id: "todo", etiqueta: "Todo" },
  { id: "12m", etiqueta: "Últimos 12 meses" },
  { id: "anio", etiqueta: "Este año" },
  { id: "anio-anterior", etiqueta: "Año pasado" },
];

export const PERIODO_POR_DEFECTO: Periodo = "todo";

export function esPeriodo(valor: unknown): valor is Periodo {
  return typeof valor === "string" && PERIODOS.some((p) => p.id === valor);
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
 * Convierte los parámetros de la URL en filtros validados. Tolerante: un período
 * desconocido vuelve a "todo" y una mascota inválida se descarta con un mensaje.
 */
export function parsearParametrosReporte(entrada: EntradaParametros): ParametrosReporte {
  const crudo = leer(entrada, "periodo");
  const periodo = esPeriodo(crudo) ? crudo : PERIODO_POR_DEFECTO;
  const { filtros, errores } = parsearFiltrosReporte({ mascotaId: leer(entrada, "mascota") });
  const salida: ParametrosReporte = { periodo, errores: Object.values(errores ?? {}).flat() };
  if (filtros.mascotaId) salida.mascotaId = filtros.mascotaId;
  return salida;
}

/** Query string (sin "?"); omite los valores por defecto para URLs cortas. */
export function construirQuery(p: { mascotaId?: string; periodo?: Periodo }): string {
  const q = new URLSearchParams();
  if (p.mascotaId) q.set("mascota", p.mascotaId);
  if (p.periodo && p.periodo !== PERIODO_POR_DEFECTO) q.set("periodo", p.periodo);
  return q.toString();
}

/** Rango de fechas de aplicación que cubre el período, respecto de `hoy`. */
export function rangoDePeriodo(periodo: Periodo, hoy: FechaISO): Rango {
  const anio = Number(hoy.slice(0, 4));
  switch (periodo) {
    case "todo":
      return {};
    case "12m":
      // Del primer día de hace 11 meses hasta hoy: 12 meses calendario completos.
      return { desde: sumarMeses(`${hoy.slice(0, 7)}-01`, -11), hasta: hoy };
    case "anio":
      return { desde: `${anio}-01-01`, hasta: `${anio}-12-31` };
    case "anio-anterior":
      return { desde: `${anio - 1}-01-01`, hasta: `${anio - 1}-12-31` };
  }
}

/** Etiqueta legible del período: "Todo el historial", "Año 2026"... */
export function etiquetaPeriodo(periodo: Periodo, hoy: FechaISO): string {
  const anio = Number(hoy.slice(0, 4));
  switch (periodo) {
    case "todo":
      return "Todo el historial";
    case "12m":
      return "Últimos 12 meses";
    case "anio":
      return `Año ${anio}`;
    case "anio-anterior":
      return `Año ${anio - 1}`;
  }
}
