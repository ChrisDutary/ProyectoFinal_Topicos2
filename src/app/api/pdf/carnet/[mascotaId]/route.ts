/**
 * GET /api/pdf/carnet/:mascotaId → carnet digital de vacunación en PDF.
 * 404 si la mascota no existe o no es del usuario (obtenerMascota filtra por user_id).
 */
import type { NextRequest } from "next/server";
import { generarPdfCarnet } from "@/components/pdf/documentos";
import { hoyISO } from "@/lib/dominio/fechas";
import { construirCarnet } from "@/lib/reportes/carnet";
import { nombreArchivoPdf } from "@/lib/reportes/formato";
import { listarCatalogo } from "@/servicios/catalogo";
import { obtenerMascota } from "@/servicios/mascotas";
import { listarVacunasDeMascota } from "@/servicios/vacunas";
import { respuestaError, respuestaPdf, usuarioActual } from "../../_respuesta";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ mascotaId: string }> },
) {
  if (!(await usuarioActual())) return respuestaError(401, "No autenticado.");
  const { mascotaId } = await params;

  try {
    const mascota = await obtenerMascota(mascotaId);
    if (!mascota) return respuestaError(404, "Mascota no encontrada.");

    const [aplicaciones, catalogo] = await Promise.all([
      listarVacunasDeMascota(mascota.id),
      listarCatalogo(mascota.especie),
    ]);
    const hoy = hoyISO();
    const carnet = construirCarnet({ mascotas: [mascota], aplicaciones, catalogo }, mascota.id, hoy);
    if (!carnet) return respuestaError(404, "Mascota no encontrada.");

    const pdf = await generarPdfCarnet(carnet);
    return respuestaPdf(pdf, nombreArchivoPdf("carnet", mascota.nombre, hoy));
  } catch (error) {
    console.error("[pdf/carnet]", error);
    return respuestaError(500, "No se pudo generar el PDF.");
  }
}
