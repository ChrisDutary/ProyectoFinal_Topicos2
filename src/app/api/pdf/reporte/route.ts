/**
 * GET /api/pdf/reporte?tab=&mascota=&vacuna=&desde=&hasta=&dias=
 * PDF del informe indicado con los mismos filtros que la página /reportes.
 * Solo datos del usuario de la sesión (cargarDatosReportes filtra por user_id).
 */
import type { NextRequest } from "next/server";
import { generarPdfReporte } from "@/components/pdf/documentos";
import { hoyISO } from "@/lib/dominio/fechas";
import { describirFiltros, nombreArchivoPdf } from "@/lib/reportes/formato";
import { construirInforme } from "@/lib/reportes/informes";
import { parsearParametrosReporte } from "@/lib/reportes/parametros";
import { documentoDeInforme } from "@/lib/reportes/tablas";
import { cargarDatosReportes } from "@/servicios/reportes";
import { respuestaError, respuestaPdf, usuarioActual } from "../_respuesta";

export async function GET(request: NextRequest) {
  if (!(await usuarioActual())) return respuestaError(401, "No autenticado.");

  try {
    const { tab, filtros, dias } = parsearParametrosReporte(request.nextUrl.searchParams);
    const datos = await cargarDatosReportes();
    const hoy = hoyISO();
    const informe = construirInforme(tab, datos, filtros, hoy, dias);
    const doc = documentoDeInforme(informe, describirFiltros(tab, filtros, dias, datos));
    const pdf = await generarPdfReporte(doc, hoy);
    return respuestaPdf(pdf, nombreArchivoPdf("reporte", tab, hoy));
  } catch (error) {
    console.error("[pdf/reporte]", error);
    return respuestaError(500, "No se pudo generar el PDF.");
  }
}
