import { describe, expect, it } from "vitest";
import type { ItemEsquema } from "@/types/dominio";
import { DHPP } from "./__fixtures__";
import {
  cantidad,
  describirReporte,
  haceDias,
  unirConY,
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

describe("textos de cantidad", () => {
  it("cantidad, haceDias y unirConY", () => {
    expect(cantidad(1, "vacuna")).toBe("1 vacuna");
    expect(cantidad(2, "vacuna")).toBe("2 vacunas");
    expect(cantidad(2, "que toca", "que tocan")).toBe("2 que tocan");
    expect(haceDias(1)).toBe("hace 1 día");
    expect(haceDias(12)).toBe("hace 12 días");
    expect(unirConY([])).toBe("");
    expect(unirConY(["a"])).toBe("a");
    expect(unirConY(["a", "b", "c"])).toBe("a, b y c");
  });

  it("describirReporte", () => {
    expect(describirReporte(undefined, "Todo el historial")).toBe("Todas las mascotas · Todo el historial");
    expect(describirReporte("Luna", "Año 2026")).toBe("Solo Luna · Año 2026");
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
