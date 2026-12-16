/** Prueba de humo: @react-pdf/renderer genera PDFs válidos con los datos de ejemplo. */
import { describe, expect, it } from "vitest";
import { crearDatos, HOY } from "@/lib/reportes/__fixtures__";
import { construirCarnet } from "@/lib/reportes/carnet";
import { construirReporteMascotas } from "@/lib/reportes/resumen";
import { documentoReporte } from "@/lib/reportes/tablas";
import { generarPdfCarnet, generarPdfReporte } from "./documentos";

const esPdf = (b: Buffer) => b.subarray(0, 5).toString() === "%PDF-";

describe("PDF", () => {
  it("genera el carnet (con y sin vacunas)", async () => {
    const datos = crearDatos();
    expect(esPdf(await generarPdfCarnet(construirCarnet(datos, "m1", HOY)!))).toBe(true);
    expect(esPdf(await generarPdfCarnet(construirCarnet(datos, "m2", HOY)!))).toBe(true);
    // Con los datos extra opcionales (migración 0003).
    const conExtra = crearDatos();
    conExtra.mascotas = conExtra.mascotas.map((m) =>
      m.id === "m1" ? { ...m, sexo: "macho", esterilizado: true, color: "Café", microchip: "985-112" } : m,
    );
    expect(esPdf(await generarPdfCarnet(construirCarnet(conExtra, "m1", HOY)!))).toBe(true);
  }, 30_000);

  it("genera el reporte por mascota (todas, una y sin vacunas)", async () => {
    const casos = [
      construirReporteMascotas(crearDatos(), HOY),
      construirReporteMascotas(crearDatos(), HOY, { mascotaId: "m2", periodo: "anio" }),
      construirReporteMascotas(crearDatos({ aplicaciones: [] }), HOY),
    ];
    for (const r of casos) expect(esPdf(await generarPdfReporte(documentoReporte(r), HOY))).toBe(true);
  }, 30_000);
});
