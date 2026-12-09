import { describe, expect, it } from "vitest";
import type { ItemEsquema } from "@/types/dominio";
import { crearDatos, DHPP } from "./__fixtures__";
import {
  describirFiltros,
  encabezadosPdf,
  nombreArchivoPdf,
  porcentaje,
  textoDias,
  textoEdad,
  textoEstado,
  textoMotivo,
} from "./formato";

const item = (motivo?: ItemEsquema["motivo"]): ItemEsquema => ({
  vacuna: DHPP,
  categoria: motivo ? "faltante" : "opcional",
  motivo,
  dosisAplicadas: 1,
  dosisRequeridas: 3,
  ultimaAplicacion: null,
  estado: null,
});

describe("textos", () => {
  it("textoEstado", () => {
    expect(textoEstado("al_dia")).toBe("Al día");
    expect(textoEstado("vencida")).toBe("Vencida");
    expect(textoEstado(null)).toBe("Reemplazada");
  });

  it("textoMotivo", () => {
    expect(textoMotivo(item("sin_aplicar"))).toBe("Sin aplicar");
    expect(textoMotivo(item("serie_incompleta"))).toBe("Serie incompleta (1 de 3 dosis)");
    expect(textoMotivo(item("refuerzo_vencido"))).toBe("Refuerzo vencido");
    expect(textoMotivo(item())).toBe("");
  });

  it("textoDias", () => {
    expect(textoDias(0)).toBe("Hoy");
    expect(textoDias(1)).toBe("Mañana");
    expect(textoDias(10)).toBe("En 10 días");
    expect(textoDias(-1)).toBe("Hace 1 día");
    expect(textoDias(-156)).toBe("Hace 156 días");
  });

  it("textoEdad", () => {
    expect(textoEdad(1)).toBe("1 semana");
    expect(textoEdad(6)).toBe("6 semanas");
    expect(textoEdad(20)).toBe("4 meses");
    expect(textoEdad(5)).toBe("5 semanas");
    expect(textoEdad(52)).toBe("11 meses");
    expect(textoEdad(127)).toBe("2 años");
  });

  it("porcentaje", () => {
    expect(porcentaje(83)).toBe("83 %");
  });
});

describe("describirFiltros", () => {
  const datos = crearDatos();
  it("muestra 'todas' cuando no hay filtros", () => {
    expect(describirFiltros("historial", {}, 30, datos)).toBe("Mascota: todas · Vacuna: todas");
  });

  it("incluye nombres, fechas y días según el informe", () => {
    expect(
      describirFiltros("historial", { mascotaId: "m1", vacunaId: "v-dhpp", desde: "2024-01-01" }, 30, datos),
    ).toBe("Mascota: Firulais · Vacuna: Polivalente DHPP · Aplicadas desde 01/01/2024 hasta hoy");
    expect(describirFiltros("vencidas", { hasta: "2025-12-31" }, 30, datos)).toContain(
      "desde el inicio hasta 31/12/2025",
    );
    expect(describirFiltros("proximas", { desde: "2024-01-01" }, 60, datos)).toBe(
      "Mascota: todas · Vacuna: todas · Próximos 60 días",
    );
    expect(describirFiltros("cumplimiento", { vacunaId: "v-dhpp" }, 30, datos)).toBe("Mascota: todas");
  });
});

describe("archivo PDF", () => {
  it("nombreArchivoPdf quita tildes, ñ y símbolos", () => {
    expect(nombreArchivoPdf("carnet", "Ñoño Pérez", "2026-12-08")).toBe("carnet-nono-perez-2026-12-08.pdf");
    expect(nombreArchivoPdf("carnet", "  ¡Max!  ", "2026-12-08")).toBe("carnet-max-2026-12-08.pdf");
    expect(nombreArchivoPdf("reporte", "", "2026-12-08")).toBe("reporte-2026-12-08.pdf");
  });

  it("encabezadosPdf", () => {
    const h = encabezadosPdf("carnet-max-2026-12-08.pdf");
    expect(h["Content-Type"]).toBe("application/pdf");
    expect(h["Content-Disposition"]).toBe('attachment; filename="carnet-max-2026-12-08.pdf"');
  });
});
