import { describe, expect, it } from "vitest";
import { crearDatos, HOY } from "./__fixtures__";
import { construirDashboard, gastoUltimosMeses } from "./dashboard";

describe("gastoUltimosMeses", () => {
  it("devuelve 12 meses terminando en el mes de hoy, con ceros", () => {
    const meses = gastoUltimosMeses(crearDatos().aplicaciones, HOY);
    expect(meses).toHaveLength(12);
    expect(meses[0]).toEqual({ clave: "2025-07", etiqueta: "jul 2025", total: 0 });
    expect(meses[11]).toEqual({ clave: "2026-06", etiqueta: "jun 2026", total: 0 });
    expect(meses.find((m) => m.clave === "2026-03")?.total).toBe(20);
    expect(meses.reduce((s, m) => s + m.total, 0)).toBe(20);
  });

  it("cruza el cambio de año y acepta otro tamaño", () => {
    const meses = gastoUltimosMeses([], "2026-02-28", 3);
    expect(meses.map((m) => m.clave)).toEqual(["2025-12", "2026-01", "2026-02"]);
  });
});

describe("construirDashboard", () => {
  it("arma KPI, estados, cumplimiento y próximas 30 días", () => {
    const d = construirDashboard(crearDatos(), HOY);
    expect(d.resumen).toEqual({
      totalMascotas: 3,
      totalAplicadas: 8,
      alDia: 2,
      proximas: 1,
      vencidas: 1,
      gastoTotal: 130.5,
    });
    expect(d.porEstado.map((e) => [e.estado, e.valor])).toEqual([
      ["al_dia", 2],
      ["proxima", 1],
      ["vencida", 1],
    ]);
    expect(d.cumplimiento.map((c) => c.porcentaje)).toEqual([50, 100, 100]);
    expect(d.proximas30.map((p) => p.id)).toEqual(["a5"]);
    expect(d.gastoUltimos12Meses).toHaveLength(12);
  });

  it("usuario nuevo: todo en cero", () => {
    const d = construirDashboard({ mascotas: [], aplicaciones: [], catalogo: [] }, HOY);
    expect(d.resumen.totalMascotas).toBe(0);
    expect(d.resumen.gastoTotal).toBe(0);
    expect(d.porEstado.every((e) => e.valor === 0)).toBe(true);
    expect(d.cumplimiento).toEqual([]);
    expect(d.proximas30).toEqual([]);
  });
});
