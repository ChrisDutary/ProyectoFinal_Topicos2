/**
 * Esquema recomendado / vacunas faltantes.
 * CONTRATO del orquestador; implementación: agente A2.
 */
import type {
  CatalogoVacuna,
  FechaISO,
  Mascota,
  ResultadoEsquema,
  VacunaAplicada,
} from "@/types/dominio";

export const AVISO_REFERENCIAL = "Información referencial. Consulte a su médico veterinario.";

/**
 * Compara las aplicaciones de UNA mascota contra el catálogo de su especie.
 * Reglas por cada vacuna del catálogo con la misma especie:
 *  1. edad < edad_minima_semanas y sin aplicaciones → "pendiente_por_edad".
 *  2. dosis aplicadas ≥ dosis_iniciales y última NO vencida → "aplicada".
 *  3. obligatoria y no aplicada → "faltante", con motivo:
 *     0 dosis → "sin_aplicar"; < dosis_iniciales → "serie_incompleta";
 *     serie completa pero última vencida → "refuerzo_vencido".
 *  4. no obligatoria y no aplicada → "opcional".
 * porcentajeCumplimiento = round(100 · obligatorias "aplicada" /
 * obligatorias que no están "pendiente_por_edad"); 100 si el divisor es 0.
 * Orden de items: obligatorias primero, luego por nombre.
 */
export function evaluarEsquema(_params: {
  mascota: Mascota;
  catalogo: CatalogoVacuna[];
  aplicadas: VacunaAplicada[];
  hoy: FechaISO;
}): ResultadoEsquema {
  throw new Error("No implementado");
}
