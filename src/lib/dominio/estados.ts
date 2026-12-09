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
import { compararPorFechaEId, diferenciaEnDias } from "./fechas";

/** Días de anticipación para considerar una vacuna "próxima". */
export const DIAS_ALERTA = 15;

/**
 * - proxima_fecha < hoy                 → "vencida"
 * - 0 ≤ (proxima_fecha - hoy) ≤ 15 días → "proxima"
 * - en otro caso                        → "al_dia"
 */
export function calcularEstado(proximaFecha: FechaISO, hoy: FechaISO): EstadoVacuna {
  const dias = diferenciaEnDias(hoy, proximaFecha);
  if (dias < 0) return "vencida";
  if (dias <= DIAS_ALERTA) return "proxima";
  return "al_dia";
}

/**
 * Deja solo la aplicación más reciente (mayor fecha_aplicacion) de cada
 * par (mascota_id, vacuna_id). Las anteriores ya fueron reemplazadas y
 * no generan alertas.
 * Empate de fecha: gana el id mayor (mismo orden que recalcularSerie).
 * El resultado conserva el orden relativo de la entrada.
 */
export function ultimasAplicaciones<T extends VacunaAplicada>(aplicaciones: T[]): T[] {
  const ultimas = new Map<string, T>();
  for (const ap of aplicaciones) {
    const clave = `${ap.mascota_id}|${ap.vacuna_id}`;
    const actual = ultimas.get(clave);
    if (!actual || compararPorFechaEId(ap, actual) > 0) ultimas.set(clave, ap);
  }
  const elegidas = new Set(ultimas.values());
  return aplicaciones.filter((ap) => elegidas.has(ap));
}

/** Agrega estado y diasRestantes a cada aplicación (no filtra). */
export function conEstado(aplicaciones: VacunaAplicadaDetalle[], hoy: FechaISO): VacunaConEstado[] {
  return aplicaciones.map((ap) => ({
    ...ap,
    estado: calcularEstado(ap.proxima_fecha, hoy),
    diasRestantes: diferenciaEnDias(hoy, ap.proxima_fecha),
  }));
}

/** Ordena por proxima_fecha ascendente (copia; estable). */
export function ordenarPorProximaFecha<T extends { proxima_fecha: FechaISO }>(lista: T[]): T[] {
  return [...lista].sort((a, b) =>
    a.proxima_fecha === b.proxima_fecha ? 0 : a.proxima_fecha < b.proxima_fecha ? -1 : 1,
  );
}

/** Últimas aplicaciones en estado "proxima" o "vencida", ordenadas por proxima_fecha asc. */
export function alertas(aplicaciones: VacunaAplicadaDetalle[], hoy: FechaISO): VacunaConEstado[] {
  const conAlerta = conEstado(ultimasAplicaciones(aplicaciones), hoy).filter(
    (ap) => ap.estado !== "al_dia",
  );
  return ordenarPorProximaFecha(conAlerta);
}
