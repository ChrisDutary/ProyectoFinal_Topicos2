/**
 * GET /api/pdf/reporte?mascota=&periodo=
 * PDF del reporte por mascota con los mismos filtros que la página /reportes.
 * Solo datos del usuario de la sesión (cargarDatosReportes filtra por user_id).
 */
import type { NextRequest } from "next/server";
import { generarPdfReporte } from "@/components/pdf/documentos";
import { hoyISO } from "@/lib/dominio/fechas";
import { nombreArchivoPdf } from "@/lib/reportes/formato";
import { parsearParametrosReporte } from "@/lib/reportes/parametros";
import { construirReporteMascotas } from "@/lib/reportes/resumen";
import { documentoReporte } from "@/lib/reportes/tablas";
import { cargarDatosReportes } from "@/servicios/reportes";
import { respuestaError, respuestaPdf, usuarioActual } from "../_respuesta";

export async function GET(request: NextRequest) {
  if (!(await usuarioActual())) return respuestaError(401, "No autenticado.");

  try {
    const { mascotaId, periodo } = parsearParametrosReporte(request.nextUrl.searchParams);
    const datos = await cargarDatosReportes();
    const hoy = hoyISO();
    const reporte = construirReporteMascotas(datos, hoy, { mascotaId, periodo });
    const pdf = await generarPdfReporte(documentoReporte(reporte), hoy);
    const nombre = reporte.mascotaId ? reporte.mascotas[0].mascota.nombre : "vacunas";
    return respuestaPdf(pdf, nombreArchivoPdf("reporte", nombre, hoy));
  } catch (error) {
    console.error("[pdf/reporte]", error);
    return respuestaError(500, "No se pudo generar el PDF.");
  }
}
