/**
 * Esquema recomendado / vacunas faltantes.
 * CONTRATO del orquestador; implementación: agente A2.
 */
import type {
  CatalogoVacuna,
  FechaISO,
  ItemEsquema,
  Mascota,
  ResultadoEsquema,
  VacunaAplicada,
} from "@/types/dominio";
import { calcularEstado, ultimasAplicaciones } from "./estados";
import { edadEnSemanas } from "./fechas";

export const AVISO_REFERENCIAL = "Información referencial. Consulte a su médico veterinario.";

/** Clasifica una vacuna del catálogo según sus aplicaciones (ya filtradas por mascota y vacuna). */
function evaluarVacuna(
  vacuna: CatalogoVacuna,
  aplicaciones: VacunaAplicada[],
  edadSemanas: number,
  hoy: FechaISO,
): ItemEsquema {
  const dosisAplicadas = aplicaciones.length;
  const dosisRequeridas = vacuna.dosis_iniciales;
  const ultimaAplicacion = ultimasAplicaciones(aplicaciones)[0] ?? null;
  const estado = ultimaAplicacion ? calcularEstado(ultimaAplicacion.proxima_fecha, hoy) : null;
  const base = { vacuna, dosisAplicadas, dosisRequeridas, ultimaAplicacion, estado };

  if (edadSemanas < vacuna.edad_minima_semanas && dosisAplicadas === 0) {
    return { ...base, categoria: "pendiente_por_edad" };
  }
  if (dosisAplicadas >= dosisRequeridas && estado !== "vencida") {
    return { ...base, categoria: "aplicada" };
  }
  if (vacuna.obligatoria) {
    const motivo =
      dosisAplicadas === 0
        ? "sin_aplicar"
        : dosisAplicadas < dosisRequeridas
          ? "serie_incompleta"
          : "refuerzo_vencido";
    return { ...base, categoria: "faltante", motivo };
  }
  return { ...base, categoria: "opcional" };
}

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
 * Las aplicaciones de otras mascotas se ignoran. "Última" = mayor fecha_aplicacion
 * (empate: mayor id), igual que en estados.ts.
 */
export function evaluarEsquema(params: {
  mascota: Mascota;
  catalogo: CatalogoVacuna[];
  aplicadas: VacunaAplicada[];
  hoy: FechaISO;
}): ResultadoEsquema {
  const { mascota, catalogo, aplicadas, hoy } = params;
  const edadSemanas = edadEnSemanas(mascota.fecha_nacimiento, hoy);
  const propias = aplicadas.filter((ap) => ap.mascota_id === mascota.id);

  const items = catalogo
    .filter((v) => v.especie === mascota.especie)
    .map((v) =>
      evaluarVacuna(
        v,
        propias.filter((ap) => ap.vacuna_id === v.id),
        edadSemanas,
        hoy,
      ),
    )
    .sort(
      (a, b) =>
        Number(b.vacuna.obligatoria) - Number(a.vacuna.obligatoria) ||
        a.vacuna.nombre.localeCompare(b.vacuna.nombre, "es"),
    );

  const aplicables = items.filter(
    (i) => i.vacuna.obligatoria && i.categoria !== "pendiente_por_edad",
  );
  const cumplidas = aplicables.filter((i) => i.categoria === "aplicada").length;
  const porcentajeCumplimiento =
    aplicables.length === 0 ? 100 : Math.round((100 * cumplidas) / aplicables.length);

  return { mascotaId: mascota.id, edadSemanas, items, porcentajeCumplimiento };
}
