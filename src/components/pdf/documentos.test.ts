/** Prueba de humo: @react-pdf/renderer genera PDFs válidos con los datos de ejemplo. */
import { describe, expect, it } from "vitest";
import { crearDatos, HOY } from "@/lib/reportes/__fixtures__";
import { construirCarnet } from "@/lib/reportes/carnet";
import { construirInforme } from "@/lib/reportes/informes";
import { INFORMES } from "@/lib/reportes/parametros";
import { documentoDeInforme } from "@/lib/reportes/tablas";
import { generarPdfCarnet, generarPdfReporte } from "./documentos";

const esPdf = (b: Buffer) => b.subarray(0, 5).toString() === "%PDF-";

describe("PDF", () => {
  it("genera el carnet (con y sin vacunas)", async () => {
    const datos = crearDatos();
    expect(esPdf(await generarPdfCarnet(construirCarnet(datos, "m1", HOY)!))).toBe(true);
    expect(esPdf(await generarPdfCarnet(construirCarnet(datos, "m2", HOY)!))).toBe(true);
  }, 30_000);

  it("genera el PDF de cada informe", async () => {
    const datos = crearDatos();
    for (const meta of INFORMES) {
      const doc = documentoDeInforme(construirInforme(meta.id, datos, {}, HOY, 90), "Ñandú · ¿tildes? áéíóú");
      expect(esPdf(await generarPdfReporte(doc, HOY))).toBe(true);
    }
  }, 30_000);
});
