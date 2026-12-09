/**
 * Cálculos de reportes (puros, sobre datos ya cargados del usuario).
 * CONTRATO del orquestador; implementación: agente A2.
 */
import type {
  FechaISO,
  FiltrosReporte,
  ResumenDashboard,
  TotalPorClave,
  VacunaAplicadaDetalle,
  VacunaConEstado,
} from "@/types/dominio";
import { conEstado, ordenarPorProximaFecha, ultimasAplicaciones } from "./estados";

/** Abreviaturas de mes en español (fijas; Intl usa "sept" en algunos entornos). */
export const MESES_CORTOS = [
  "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic",
] as const;

export const SIN_VETERINARIO = "Sin especificar";

/** Redondea a centavos para evitar ruido de coma flotante (0.1 + 0.2). */
function aCentavos(valor: number): number {
  return Math.round(valor * 100) / 100;
}

/**
 * Suma `costo` agrupando por la clave que devuelve `agrupar`. Ignora costo null
 * (un grupo cuyos costos son todos null no aparece). Devuelve en orden de inserción.
 */
function sumarCostos(
  aplicaciones: VacunaAplicadaDetalle[],
  agrupar: (ap: VacunaAplicadaDetalle) => { clave: string; etiqueta: string },
): TotalPorClave[] {
  const totales = new Map<string, TotalPorClave>();
  for (const ap of aplicaciones) {
    if (ap.costo == null) continue;
    const { clave, etiqueta } = agrupar(ap);
    const actual = totales.get(clave) ?? { clave, etiqueta, total: 0 };
    actual.total += ap.costo;
    totales.set(clave, actual);
  }
  return [...totales.values()].map((t) => ({ ...t, total: aCentavos(t.total) }));
}

/** Orden descendente por total; empate por etiqueta (es). */
function ordenDescPorTotal(a: TotalPorClave, b: TotalPorClave): number {
  return b.total - a.total || a.etiqueta.localeCompare(b.etiqueta, "es");
}

/** Orden ascendente por clave (sirve para "YYYY" y "YYYY-MM"). */
function ordenPorClave(a: TotalPorClave, b: TotalPorClave): number {
  return a.clave < b.clave ? -1 : a.clave > b.clave ? 1 : 0;
}

/**
 * Aplica filtros por mascota, vacuna y rango de fecha_aplicacion (inclusivo).
 * Un filtro ausente o string vacío no filtra.
 */
export function filtrarAplicaciones(
  aplicaciones: VacunaAplicadaDetalle[],
  filtros: FiltrosReporte,
): VacunaAplicadaDetalle[] {
  const { mascotaId, vacunaId, desde, hasta } = filtros;
  return aplicaciones.filter(
    (ap) =>
      (!mascotaId || ap.mascota_id === mascotaId) &&
      (!vacunaId || ap.vacuna_id === vacunaId) &&
      (!desde || ap.fecha_aplicacion >= desde) &&
      (!hasta || ap.fecha_aplicacion <= hasta),
  );
}

/** Últimas aplicaciones cuya proxima_fecha cae en [hoy, hoy + dias]. Orden asc. */
export function proximasEnDias(
  aplicaciones: VacunaAplicadaDetalle[],
  hoy: FechaISO,
  dias: 30 | 60 | 90,
): VacunaConEstado[] {
  const enVentana = conEstado(ultimasAplicaciones(aplicaciones), hoy).filter(
    (ap) => ap.diasRestantes >= 0 && ap.diasRestantes <= dias,
  );
  return ordenarPorProximaFecha(enVentana);
}

/** Últimas aplicaciones vencidas, con diasRestantes negativo. Más atrasadas primero. */
export function vencidas(aplicaciones: VacunaAplicadaDetalle[], hoy: FechaISO): VacunaConEstado[] {
  const lista = conEstado(ultimasAplicaciones(aplicaciones), hoy).filter(
    (ap) => ap.estado === "vencida",
  );
  return ordenarPorProximaFecha(lista);
}

/** Suma de costo por mascota (clave = mascota_id, etiqueta = nombre). Ignora costo null. Orden desc por total. */
export function gastoPorMascota(aplicaciones: VacunaAplicadaDetalle[]): TotalPorClave[] {
  return sumarCostos(aplicaciones, (ap) => ({
    clave: ap.mascota_id,
    etiqueta: ap.mascota_nombre,
  })).sort(ordenDescPorTotal);
}

/** Suma de costo por mes (clave = "YYYY-MM", etiqueta = "ene 2026"). Orden cronológico. */
export function gastoPorMes(aplicaciones: VacunaAplicadaDetalle[]): TotalPorClave[] {
  return sumarCostos(aplicaciones, (ap) => {
    const clave = ap.fecha_aplicacion.slice(0, 7);
    const mes = Number(clave.slice(5, 7));
    return { clave, etiqueta: `${MESES_CORTOS[mes - 1]} ${clave.slice(0, 4)}` };
  }).sort(ordenPorClave);
}

/** Suma de costo por año (clave = etiqueta = "YYYY"). Orden cronológico. */
export function gastoPorAnio(aplicaciones: VacunaAplicadaDetalle[]): TotalPorClave[] {
  return sumarCostos(aplicaciones, (ap) => {
    const anio = ap.fecha_aplicacion.slice(0, 4);
    return { clave: anio, etiqueta: anio };
  }).sort(ordenPorClave);
}

/**
 * Cantidad de aplicaciones por veterinario/clínica (null → "Sin especificar"). Orden desc.
 * El nombre se recorta (trim); vacío o solo espacios también es "Sin especificar".
 * Cuenta todas las aplicaciones (no solo las últimas). Empate: por etiqueta.
 */
export function vacunasPorVeterinaria(aplicaciones: VacunaAplicadaDetalle[]): TotalPorClave[] {
  const conteo = new Map<string, number>();
  for (const ap of aplicaciones) {
    const nombre = ap.veterinario?.trim() || SIN_VETERINARIO;
    conteo.set(nombre, (conteo.get(nombre) ?? 0) + 1);
  }
  return [...conteo.entries()]
    .map(([nombre, total]) => ({ clave: nombre, etiqueta: nombre, total }))
    .sort(ordenDescPorTotal);
}

/**
 * Resumen general. Estados se calculan solo sobre las últimas aplicaciones.
 * totalAplicadas y gastoTotal consideran TODAS las aplicaciones (historial completo).
 */
export function resumenDashboard(
  totalMascotas: number,
  aplicaciones: VacunaAplicadaDetalle[],
  hoy: FechaISO,
): ResumenDashboard {
  const estados = conEstado(ultimasAplicaciones(aplicaciones), hoy);
  const contar = (estado: VacunaConEstado["estado"]) =>
    estados.filter((ap) => ap.estado === estado).length;
  const gastoTotal = aCentavos(aplicaciones.reduce((suma, ap) => suma + (ap.costo ?? 0), 0));
  return {
    totalMascotas,
    totalAplicadas: aplicaciones.length,
    proximas: contar("proxima"),
    vencidas: contar("vencida"),
    alDia: contar("al_dia"),
    gastoTotal,
  };
}
