import { describe, expect, it } from "vitest";
import {
  construirQuery,
  esTipoInforme,
  INFORMES,
  metaInforme,
  parsearParametrosReporte,
} from "./parametros";

const UUID_M = "3f8a2c1e-1b2d-4c3e-9f00-123456789abc";
const UUID_V = "9a1b2c3d-4e5f-4a6b-8c7d-0123456789ab";

describe("INFORMES", () => {
  it("define los 7 informes con id único", () => {
    expect(new Set(INFORMES.map((i) => i.id)).size).toBe(7);
    expect(metaInforme("proximas").filtros.dias).toBe(true);
  });

  it("esTipoInforme valida", () => {
    expect(esTipoInforme("gastos")).toBe(true);
    expect(esTipoInforme("otro")).toBe(false);
    expect(esTipoInforme(undefined)).toBe(false);
  });
});

describe("parsearParametrosReporte", () => {
  it("valores por defecto con entrada vacía", () => {
    expect(parsearParametrosReporte({})).toEqual({
      tab: "historial",
      filtros: {},
      dias: 30,
      errores: [],
    });
  });

  it("lee todos los parámetros válidos desde un objeto (searchParams)", () => {
    const p = parsearParametrosReporte({
      tab: "proximas",
      mascota: UUID_M,
      vacuna: UUID_V,
      desde: "2026-01-01",
      hasta: "2026-12-31",
      dias: "90",
    });
    expect(p).toEqual({
      tab: "proximas",
      filtros: { mascotaId: UUID_M, vacunaId: UUID_V, desde: "2026-01-01", hasta: "2026-12-31" },
      dias: 90,
      errores: [],
    });
  });

  it("acepta URLSearchParams (Route Handlers)", () => {
    const p = parsearParametrosReporte(new URLSearchParams(`tab=gastos&mascota=${UUID_M}&dias=60`));
    expect(p.tab).toBe("gastos");
    expect(p.filtros).toEqual({ mascotaId: UUID_M });
    expect(p.dias).toBe(60);
  });

  it("toma el primer valor de parámetros repetidos", () => {
    expect(parsearParametrosReporte({ tab: ["vencidas", "gastos"] }).tab).toBe("vencidas");
  });

  it("descarta valores inválidos e informa errores de filtros", () => {
    const p = parsearParametrosReporte({
      tab: "hackeo",
      mascota: "no-uuid",
      desde: "2026-13-01",
      dias: "45",
    });
    expect(p.tab).toBe("historial");
    expect(p.dias).toBe(30);
    expect(p.filtros).toEqual({});
    expect(p.errores).toContain("Mascota inválida.");
    expect(p.errores.length).toBeGreaterThanOrEqual(2);
  });

  it("si desde > hasta descarta hasta", () => {
    const p = parsearParametrosReporte({ desde: "2026-05-01", hasta: "2026-01-01" });
    expect(p.filtros).toEqual({ desde: "2026-05-01" });
    expect(p.errores).toHaveLength(1);
  });
});

describe("construirQuery", () => {
  it("omite vacíos y días por defecto", () => {
    expect(construirQuery({ tab: "historial", filtros: {}, dias: 30 })).toBe("tab=historial");
  });

  it("incluye todos los filtros y días distintos de 30", () => {
    const q = construirQuery({
      tab: "proximas",
      filtros: { mascotaId: UUID_M, vacunaId: UUID_V, desde: "2026-01-01", hasta: "2026-02-01" },
      dias: 60,
    });
    expect(q).toBe(
      `tab=proximas&mascota=${UUID_M}&vacuna=${UUID_V}&desde=2026-01-01&hasta=2026-02-01&dias=60`,
    );
  });

  it("es inversa de parsearParametrosReporte", () => {
    const original = { tab: "vencidas" as const, filtros: { mascotaId: UUID_M, desde: "2025-01-01" }, dias: 90 as const };
    const p = parsearParametrosReporte(new URLSearchParams(construirQuery(original)));
    expect(p).toEqual({ ...original, errores: [] });
  });
});
