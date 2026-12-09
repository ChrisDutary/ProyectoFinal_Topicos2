/**
 * Utilidades de fecha y cálculo de próxima fecha.
 * CONTRATO: firmas fijadas por el orquestador. Implementación: agente A2.
 * Todas las funciones son puras y trabajan con "YYYY-MM-DD" en UTC.
 */
import type { FechaISO, ReglaRefuerzo } from "@/types/dominio";

/** Zona horaria de referencia para "hoy". */
export const ZONA_HORARIA = "America/Panama";

/** Fecha de hoy en America/Panama como "YYYY-MM-DD". */
export function hoyISO(_ahora: Date = new Date()): FechaISO {
  throw new Error("No implementado");
}

/** true si el string es una fecha válida "YYYY-MM-DD". */
export function esFechaISO(_valor: string): boolean {
  throw new Error("No implementado");
}

/** Suma meses; si el día no existe en el mes destino usa el último día (31-ene + 1 = 28/29-feb). */
export function sumarMeses(_fecha: FechaISO, _meses: number): FechaISO {
  throw new Error("No implementado");
}

export function sumarSemanas(_fecha: FechaISO, _semanas: number): FechaISO {
  throw new Error("No implementado");
}

/** Días enteros de `desde` a `hasta` (negativo si hasta < desde). */
export function diferenciaEnDias(_desde: FechaISO, _hasta: FechaISO): number {
  throw new Error("No implementado");
}

/** Semanas completas de vida a la fecha `hoy`. */
export function edadEnSemanas(_fechaNacimiento: FechaISO, _hoy: FechaISO): number {
  throw new Error("No implementado");
}

/**
 * Próxima fecha de una aplicación.
 * - Si numeroDosis < dosis_iniciales → fecha + intervalo_inicial_semanas.
 * - En otro caso → fecha + intervalo_refuerzo_meses.
 * numeroDosis empieza en 1.
 */
export function calcularProximaFecha(
  _fechaAplicacion: FechaISO,
  _numeroDosis: number,
  _regla: ReglaRefuerzo,
): FechaISO {
  throw new Error("No implementado");
}

/**
 * Recalcula la serie completa de una vacuna para UNA mascota (tras crear,
 * editar o borrar una aplicación). Ordena por fecha_aplicacion ascendente
 * (empate: por id), numera dosis 1..n y devuelve la próxima fecha de cada una.
 */
export function recalcularSerie(
  _aplicaciones: { id: string; fecha_aplicacion: FechaISO }[],
  _regla: ReglaRefuerzo,
): { id: string; numeroDosis: number; proxima_fecha: FechaISO }[] {
  throw new Error("No implementado");
}
