/**
 * Ayudas de presentación para vacunas, historial y esquema. Módulo PURO (A3 · Interfaz).
 * No calcula nada que se guarde: la próxima fecha real la calcula siempre el servidor.
 */
import type {
  CatalogoVacuna,
  EstadoVacuna,
  FechaISO,
  ItemEsquema,
  ReglaRefuerzo,
  VacunaAplicada,
} from "@/types/dominio";
import { calcularProximaFecha, compararPorFechaEId, esFechaISO } from "@/lib/dominio/fechas";
import { calcularEstado, ultimasAplicaciones } from "@/lib/dominio/estados";

function plural(n: number, singular: string, pluralTexto: string): string {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

export type FilaHistorial<T extends VacunaAplicada> = T & {
  /** Posición de la dosis en la serie de esa vacuna (1..n). */
  numeroDosis: number;
  /** true si es la última aplicación de esa vacuna (la que define el estado). */
  esUltima: boolean;
  /** Estado de la última aplicación; null en las reemplazadas. */
  estado: EstadoVacuna | null;
};

/**
 * Prepara el historial de UNA mascota: numera las dosis de cada vacuna en el
 * orden canónico (fecha asc, empate por id) y marca la última de cada una con
 * su estado. Devuelve las filas de la más reciente a la más antigua.
 */
export function prepararHistorial<T extends VacunaAplicada>(
  aplicaciones: T[],
  hoy: FechaISO,
): FilaHistorial<T>[] {
  const ultimas = new Set(ultimasAplicaciones(aplicaciones));
  const contador = new Map<string, number>();
  const ascendente = [...aplicaciones].sort(compararPorFechaEId).map((ap) => {
    const clave = `${ap.mascota_id}|${ap.vacuna_id}`;
    const numeroDosis = (contador.get(clave) ?? 0) + 1;
    contador.set(clave, numeroDosis);
    const esUltima = ultimas.has(ap);
    return {
      ...ap,
      numeroDosis,
      esUltima,
      estado: esUltima ? calcularEstado(ap.proxima_fecha, hoy) : null,
    };
  });
  return ascendente.reverse();
}

/** Texto de días para alertas: "Vence hoy", "Faltan 3 días", "Vencida hace 5 días". */
export function textoDias(diasRestantes: number): string {
  if (diasRestantes === 0) return "Vence hoy";
  if (diasRestantes === 1) return "Vence mañana";
  if (diasRestantes > 0) return `Faltan ${diasRestantes} días`;
  const atraso = -diasRestantes;
  return `${plural(atraso, "día", "días")} de atraso`;
}

/** "3 dosis iniciales cada 3 semanas · refuerzo cada 12 meses". */
export function describirIntervalos(regla: ReglaRefuerzo): string {
  const refuerzo = `refuerzo cada ${plural(regla.intervalo_refuerzo_meses, "mes", "meses")}`;
  if (regla.dosis_iniciales > 1 && regla.intervalo_inicial_semanas != null) {
    return `${regla.dosis_iniciales} dosis iniciales cada ${plural(
      regla.intervalo_inicial_semanas,
      "semana",
      "semanas",
    )} · ${refuerzo}`;
  }
  return `Dosis única inicial · ${refuerzo}`;
}

/** Motivo legible de un ítem del esquema (solo faltantes). */
export function motivoLegible(item: Pick<ItemEsquema, "motivo" | "dosisAplicadas" | "dosisRequeridas">): string {
  switch (item.motivo) {
    case "sin_aplicar":
      return "Sin aplicar";
    case "serie_incompleta":
      return `Serie incompleta (${item.dosisAplicadas} de ${item.dosisRequeridas} dosis)`;
    case "refuerzo_vencido":
      return "Refuerzo vencido";
    default:
      return "";
  }
}

/**
 * Vista previa (solo informativa) de la próxima fecha en el formulario de
 * registro. Numera la dosis según las aplicaciones previas de la misma vacuna
 * con fecha ≤ a la elegida, ignorando la que se está editando.
 * Devuelve null si faltan datos o la fecha no es válida.
 */
export function vistaPreviaProximaFecha(params: {
  vacuna: Pick<CatalogoVacuna, "id"> & ReglaRefuerzo;
  fechaAplicacion: string;
  aplicaciones: Pick<VacunaAplicada, "id" | "vacuna_id" | "fecha_aplicacion">[];
  idEditando?: string;
}): { numeroDosis: number; proximaFecha: FechaISO } | null {
  const { vacuna, fechaAplicacion, aplicaciones, idEditando } = params;
  if (!esFechaISO(fechaAplicacion)) return null;
  const previas = aplicaciones.filter(
    (ap) =>
      ap.vacuna_id === vacuna.id && ap.id !== idEditando && ap.fecha_aplicacion <= fechaAplicacion,
  ).length;
  const numeroDosis = previas + 1;
  try {
    return { numeroDosis, proximaFecha: calcularProximaFecha(fechaAplicacion, numeroDosis, vacuna) };
  } catch {
    return null;
  }
}

/** "12 semanas" / "1 año" para la edad mínima del catálogo. */
export function edadMinimaLegible(semanas: number): string {
  if (semanas === 0) return "Desde el nacimiento";
  return `Desde las ${plural(semanas, "semana", "semanas")}`;
}
