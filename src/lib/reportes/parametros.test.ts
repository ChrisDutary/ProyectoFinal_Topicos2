import { describe, expect, it } from "vitest";
import {
  construirQuery,
  esPeriodo,
  etiquetaPeriodo,
  parsearParametrosReporte,
  PERIODOS,
  rangoDePeriodo,
} from "./parametros";

const UUID_M = "3f8a2c1e-1b2d-4c3e-9f00-123456789abc";

describe("PERIODOS", () => {
  it("define 4 períodos con id único y los valida", () => {
    expect(new Set(PERIODOS.map((p) => p.id)).size).toBe(4);
    expect(esPeriodo("12m")).toBe(true);
    expect(esPeriodo("otro")).toBe(false);
    expect(esPeriodo(undefined)).toBe(false);
  });
});

describe("parsearParametrosReporte", () => {
  it("valores por defecto con entrada vacía", () => {
    expect(parsearParametrosReporte({})).toEqual({ periodo: "todo", errores: [] });
  });

  it("lee mascota y período (objeto, arreglo y URLSearchParams)", () => {
    expect(parsearParametrosReporte({ mascota: UUID_M, periodo: "anio" })).toEqual({
      mascotaId: UUID_M,
      periodo: "anio",
      errores: [],
    });
    expect(parsearParametrosReporte({ mascota: [UUID_M, "x"], periodo: ["12m"] }).mascotaId).toBe(UUID_M);
    const q = new URLSearchParams(`mascota=${UUID_M}&periodo=anio-anterior`);
    expect(parsearParametrosReporte(q)).toEqual({ mascotaId: UUID_M, periodo: "anio-anterior", errores: [] });
  });

  it("descarta valores inválidos con mensaje (y tolera la URL vieja con tab=)", () => {
    const p = parsearParametrosReporte({ mascota: "no-uuid", periodo: "siempre", tab: "gastos" });
    expect(p.mascotaId).toBeUndefined();
    expect(p.periodo).toBe("todo");
    expect(p.errores).toEqual(["Mascota inválida."]);
  });
});

describe("construirQuery", () => {
  it("omite valores por defecto", () => {
    expect(construirQuery({})).toBe("");
    expect(construirQuery({ periodo: "todo" })).toBe("");
    expect(construirQuery({ mascotaId: UUID_M, periodo: "12m" })).toBe(`mascota=${UUID_M}&periodo=12m`);
  });

  it("ida y vuelta con parsear", () => {
    const q = construirQuery({ mascotaId: UUID_M, periodo: "anio" });
    expect(parsearParametrosReporte(new URLSearchParams(q))).toEqual({ mascotaId: UUID_M, periodo: "anio", errores: [] });
  });
});

describe("rangoDePeriodo y etiquetaPeriodo", () => {
  const hoy = "2026-06-15";
  it("calcula rangos", () => {
    expect(rangoDePeriodo("todo", hoy)).toEqual({});
    expect(rangoDePeriodo("12m", hoy)).toEqual({ desde: "2025-07-01", hasta: hoy });
    expect(rangoDePeriodo("anio", hoy)).toEqual({ desde: "2026-01-01", hasta: "2026-12-31" });
    expect(rangoDePeriodo("anio-anterior", hoy)).toEqual({ desde: "2025-01-01", hasta: "2025-12-31" });
  });

  it("etiquetas legibles", () => {
    expect(etiquetaPeriodo("todo", hoy)).toBe("Todo el historial");
    expect(etiquetaPeriodo("12m", hoy)).toBe("Últimos 12 meses");
    expect(etiquetaPeriodo("anio", hoy)).toBe("Año 2026");
    expect(etiquetaPeriodo("anio-anterior", hoy)).toBe("Año 2025");
  });
});
