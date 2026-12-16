/**
 * Cálculos de la página Inicio (PUROS). Trabajan sobre los datos ya cargados
 * del usuario (`cargarDatosReportes`) y reutilizan las reglas de estados del dominio.
 */
import { conEstado, ordenarPorProximaFecha, ultimasAplicaciones } from "@/lib/dominio/estados";
import type {
  EstadoVacuna,
  FechaISO,
  Mascota,
  VacunaAplicadaDetalle,
  VacunaConEstado,
} from "@/types/dominio";

/** Días que cuenta "esta semana" para la frase de estado y "Lo que toca". */
export const DIAS_SEMANA = 7;
/** Máximo de pendientes que se muestran en "Lo que toca". */
export const MAX_PENDIENTES = 5;

export type TonoEstado = "ok" | "aviso" | "peligro";
export type FraseEstado = { tono: TonoEstado; texto: string };

/** "1 vacuna vencida" / "3 vacunas vencidas". */
function plural(n: number, singular: string, pluralTexto: string): string {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

/**
 * Pendientes de "Lo que toca": últimas aplicaciones vencidas (más atrasadas
 * primero) seguidas de las que vencen en los próximos `DIAS_SEMANA` días
 * (más cercanas primero). Se recorta a `max`.
 */
export function pendientesInicio(
  aplicaciones: VacunaAplicadaDetalle[],
  hoy: FechaISO,
  max = MAX_PENDIENTES,
): VacunaConEstado[] {
  const lista = ordenarPorProximaFecha(conEstado(ultimasAplicaciones(aplicaciones), hoy));
  const vencidas = lista.filter((ap) => ap.diasRestantes < 0);
  const semana = lista.filter((ap) => ap.diasRestantes >= 0 && ap.diasRestantes <= DIAS_SEMANA);
  return [...vencidas, ...semana].slice(0, Math.max(0, max));
}

/**
 * Una sola frase de estado general:
 * - rojo si hay vencidas (gana siempre),
 * - ámbar si hay dosis en los próximos 7 días,
 * - verde en otro caso.
 */
export function fraseEstado(aplicaciones: VacunaAplicadaDetalle[], hoy: FechaISO): FraseEstado {
  const lista = conEstado(ultimasAplicaciones(aplicaciones), hoy);
  const vencidas = lista.filter((ap) => ap.diasRestantes < 0).length;
  if (vencidas > 0) {
    return { tono: "peligro", texto: `Tienes ${plural(vencidas, "vacuna vencida", "vacunas vencidas")}` };
  }
  const semana = lista.filter((ap) => ap.diasRestantes >= 0 && ap.diasRestantes <= DIAS_SEMANA).length;
  if (semana > 0) {
    return {
      tono: "aviso",
      texto: `Tienes ${plural(semana, "vacuna próxima", "vacunas próximas")} esta semana`,
    };
  }
  return { tono: "ok", texto: "Tus mascotas están al día" };
}

/** Texto corto del plazo: "Hoy", "Mañana", "En 3 días", "Venció ayer", "Venció hace 4 días". */
export function textoPlazo(diasRestantes: number): string {
  if (diasRestantes === 0) return "Hoy";
  if (diasRestantes === 1) return "Mañana";
  if (diasRestantes > 1) return `En ${diasRestantes} días`;
  if (diasRestantes === -1) return "Venció ayer";
  return `Venció hace ${-diasRestantes} días`;
}

export type ResumenMascotaInicio = {
  mascota: Mascota;
  /** Peor estado de sus vacunas; null si no tiene vacunas registradas. */
  estado: EstadoVacuna | null;
  /** Siguiente dosis a atender (la de proxima_fecha más temprana, aunque esté vencida). */
  proxima: VacunaConEstado | null;
};

const GRAVEDAD: Record<EstadoVacuna, number> = { al_dia: 0, proxima: 1, vencida: 2 };

/** Estado y próxima vacuna de cada mascota (mismo orden que `mascotas`). */
export function resumenMascotas(
  mascotas: Mascota[],
  aplicaciones: VacunaAplicadaDetalle[],
  hoy: FechaISO,
): ResumenMascotaInicio[] {
  const lista = ordenarPorProximaFecha(conEstado(ultimasAplicaciones(aplicaciones), hoy));
  return mascotas.map((mascota) => {
    const propias = lista.filter((ap) => ap.mascota_id === mascota.id);
    const estado = propias.reduce<EstadoVacuna | null>(
      (peor, ap) => (peor === null || GRAVEDAD[ap.estado] > GRAVEDAD[peor] ? ap.estado : peor),
      null,
    );
    return { mascota, estado, proxima: propias[0] ?? null };
  });
}

/** Destino de "Registrar vacuna": con una sola mascota va directo a su formulario. */
export function hrefRegistrarVacuna(mascotas: Pick<Mascota, "id">[]): string {
  return mascotas.length === 1 ? `/mascotas/${mascotas[0].id}/vacunas/nueva` : "/mascotas";
}

/** Formulario de nueva aplicación con la vacuna preseleccionada (`?vacuna=`). */
export function hrefRegistrarDosis(ap: Pick<VacunaAplicadaDetalle, "mascota_id" | "vacuna_id">): string {
  return `/mascotas/${ap.mascota_id}/vacunas/nueva?vacuna=${encodeURIComponent(ap.vacuna_id)}`;
}
