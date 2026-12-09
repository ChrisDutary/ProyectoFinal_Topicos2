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

/** Aplica filtros por mascota, vacuna y rango de fecha_aplicacion (inclusivo). */
export function filtrarAplicaciones(
  _aplicaciones: VacunaAplicadaDetalle[],
  _filtros: FiltrosReporte,
): VacunaAplicadaDetalle[] {
  throw new Error("No implementado");
}

/** Últimas aplicaciones cuya proxima_fecha cae en [hoy, hoy + dias]. Orden asc. */
export function proximasEnDias(
  _aplicaciones: VacunaAplicadaDetalle[],
  _hoy: FechaISO,
  _dias: 30 | 60 | 90,
): VacunaConEstado[] {
  throw new Error("No implementado");
}

/** Últimas aplicaciones vencidas, con diasRestantes negativo. Más atrasadas primero. */
export function vencidas(_aplicaciones: VacunaAplicadaDetalle[], _hoy: FechaISO): VacunaConEstado[] {
  throw new Error("No implementado");
}

/** Suma de costo por mascota (clave = mascota_id, etiqueta = nombre). Ignora costo null. Orden desc por total. */
export function gastoPorMascota(_aplicaciones: VacunaAplicadaDetalle[]): TotalPorClave[] {
  throw new Error("No implementado");
}

/** Suma de costo por mes (clave = "YYYY-MM", etiqueta = "ene 2026"). Orden cronológico. */
export function gastoPorMes(_aplicaciones: VacunaAplicadaDetalle[]): TotalPorClave[] {
  throw new Error("No implementado");
}

/** Suma de costo por año (clave = etiqueta = "YYYY"). Orden cronológico. */
export function gastoPorAnio(_aplicaciones: VacunaAplicadaDetalle[]): TotalPorClave[] {
  throw new Error("No implementado");
}

/** Cantidad de aplicaciones por veterinario/clínica (null → "Sin especificar"). Orden desc. */
export function vacunasPorVeterinaria(_aplicaciones: VacunaAplicadaDetalle[]): TotalPorClave[] {
  throw new Error("No implementado");
}

/** Resumen general. Estados se calculan solo sobre las últimas aplicaciones. */
export function resumenDashboard(
  _totalMascotas: number,
  _aplicaciones: VacunaAplicadaDetalle[],
  _hoy: FechaISO,
): ResumenDashboard {
  throw new Error("No implementado");
}
