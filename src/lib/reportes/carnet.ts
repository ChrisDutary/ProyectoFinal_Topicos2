/**
 * Datos del carnet digital de UNA mascota (PURO).
 */
import { evaluarEsquema } from "@/lib/dominio/esquema";
import { conEstado, ordenarPorProximaFecha, ultimasAplicaciones } from "@/lib/dominio/estados";
import type { FechaISO } from "@/types/dominio";
import { filasHistorial } from "./informes";
import { ETIQUETA_ESPECIE, type DatosCarnet, type DatosInforme } from "./tipos";

/**
 * Arma el carnet de la mascota `mascotaId`. Devuelve null si la mascota no está
 * en `datos` (el llamador debe responder 404). Solo usa aplicaciones de esa mascota.
 */
export function construirCarnet(
  datos: DatosInforme,
  mascotaId: string,
  hoy: FechaISO,
): DatosCarnet | null {
  const mascota = datos.mascotas.find((m) => m.id === mascotaId);
  if (!mascota) return null;

  const propias = datos.aplicaciones.filter((ap) => ap.mascota_id === mascota.id);
  const esquema = evaluarEsquema({ mascota, catalogo: datos.catalogo, aplicadas: propias, hoy });
  const gastoTotal = Math.round(propias.reduce((s, ap) => s + (ap.costo ?? 0), 0) * 100) / 100;

  return {
    mascota,
    especieEtiqueta: ETIQUETA_ESPECIE[mascota.especie],
    edadSemanas: esquema.edadSemanas,
    emitido: hoy,
    historial: filasHistorial(propias, propias, hoy),
    proximasDosis: ordenarPorProximaFecha(conEstado(ultimasAplicaciones(propias), hoy)),
    porcentajeCumplimiento: esquema.porcentajeCumplimiento,
    faltantes: esquema.items.filter((i) => i.categoria === "faltante"),
    pendientesPorEdad: esquema.items.filter((i) => i.categoria === "pendiente_por_edad"),
    gastoTotal,
  };
}
