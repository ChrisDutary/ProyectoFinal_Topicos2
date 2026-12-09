/**
 * Estados de vacunas. CONTRATO del orquestador; implementación: agente A2.
 */
import type {
  EstadoVacuna,
  FechaISO,
  VacunaAplicada,
  VacunaAplicadaDetalle,
  VacunaConEstado,
} from "@/types/dominio";

/** Días de anticipación para considerar una vacuna "próxima". */
export const DIAS_ALERTA = 15;

/**
 * - proxima_fecha < hoy                 → "vencida"
 * - 0 ≤ (proxima_fecha - hoy) ≤ 15 días → "proxima"
 * - en otro caso                        → "al_dia"
 */
export function calcularEstado(_proximaFecha: FechaISO, _hoy: FechaISO): EstadoVacuna {
  throw new Error("No implementado");
}

/**
 * Deja solo la aplicación más reciente (mayor fecha_aplicacion) de cada
 * par (mascota_id, vacuna_id). Las anteriores ya fueron reemplazadas y
 * no generan alertas.
 */
export function ultimasAplicaciones<T extends VacunaAplicada>(_aplicaciones: T[]): T[] {
  throw new Error("No implementado");
}

/** Agrega estado y diasRestantes a cada aplicación (no filtra). */
export function conEstado(
  _aplicaciones: VacunaAplicadaDetalle[],
  _hoy: FechaISO,
): VacunaConEstado[] {
  throw new Error("No implementado");
}

/** Últimas aplicaciones en estado "proxima" o "vencida", ordenadas por proxima_fecha asc. */
export function alertas(_aplicaciones: VacunaAplicadaDetalle[], _hoy: FechaISO): VacunaConEstado[] {
  throw new Error("No implementado");
}
