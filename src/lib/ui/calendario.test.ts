import { describe, expect, it } from "vitest";
import {
  agruparPorFecha,
  claveMes,
  construirGrillaMes,
  desplazarMes,
  estaEnMes,
  fechaLarga,
  parsearMes,
  tituloMes,
} from "./calendario";

describe("parsearMes", () => {
  const hoy = "2026-12-08";
  it("acepta YYYY-MM válido", () => {
    expect(parsearMes("2026-03", hoy)).toEqual({ anio: 2026, mes: 3 });
  });
  it("valores inválidos o ausentes → mes de hoy", () => {
    for (const v of [undefined, "", "2026-13", "2026-00", "26-03", "1999-01", ["2026-03"], "2026-3"]) {
      expect(parsearMes(v, hoy)).toEqual({ anio: 2026, mes: 12 });
    }
  });
});

describe("desplazarMes / claveMes / tituloMes", () => {
  it("cruza años en ambos sentidos", () => {
    expect(desplazarMes({ anio: 2026, mes: 12 }, 1)).toEqual({ anio: 2027, mes: 1 });
    expect(desplazarMes({ anio: 2026, mes: 1 }, -1)).toEqual({ anio: 2025, mes: 12 });
    expect(desplazarMes({ anio: 2026, mes: 5 }, 0)).toEqual({ anio: 2026, mes: 5 });
  });
  it("formatea", () => {
    expect(claveMes({ anio: 2026, mes: 3 })).toBe("2026-03");
    expect(tituloMes({ anio: 2026, mes: 3 })).toBe("Marzo 2026");
  });
});

describe("construirGrillaMes", () => {
  it("diciembre 2026 empieza en martes y ocupa 5 semanas", () => {
    const g = construirGrillaMes({ anio: 2026, mes: 12 });
    expect(g).toHaveLength(5);
    expect(g.every((s) => s.length === 7)).toBe(true);
    expect(g[0][0]).toEqual({ fecha: "2026-11-30", dia: 30, delMes: false });
    expect(g[0][1]).toEqual({ fecha: "2026-12-01", dia: 1, delMes: true });
    expect(g[4][3]).toEqual({ fecha: "2026-12-31", dia: 31, delMes: true });
    expect(g[4][6]).toEqual({ fecha: "2027-01-03", dia: 3, delMes: false });
  });
  it("febrero 2027 (empieza en lunes, 28 días) → 4 semanas exactas", () => {
    const g = construirGrillaMes({ anio: 2027, mes: 2 });
    expect(g).toHaveLength(4);
    expect(g.flat().every((c) => c.delMes)).toBe(true);
  });
  it("bisiesto: febrero 2028 tiene 29 días del mes", () => {
    const g = construirGrillaMes({ anio: 2028, mes: 2 });
    expect(g.flat().filter((c) => c.delMes)).toHaveLength(29);
  });
  it("mes de 6 semanas (marzo 2026 empieza en domingo)", () => {
    const g = construirGrillaMes({ anio: 2026, mes: 3 });
    expect(g).toHaveLength(6);
    expect(g[0][6].fecha).toBe("2026-03-01");
  });
});

describe("estaEnMes / agruparPorFecha / fechaLarga", () => {
  it("estaEnMes", () => {
    expect(estaEnMes("2026-03-31", { anio: 2026, mes: 3 })).toBe(true);
    expect(estaEnMes("2026-04-01", { anio: 2026, mes: 3 })).toBe(false);
  });
  it("agrupa conservando el orden", () => {
    const m = agruparPorFecha(
      [
        { f: "2026-01-02", n: 1 },
        { f: "2026-01-01", n: 2 },
        { f: "2026-01-02", n: 3 },
      ],
      (x) => x.f,
    );
    expect([...m.keys()]).toEqual(["2026-01-02", "2026-01-01"]);
    expect(m.get("2026-01-02")!.map((x) => x.n)).toEqual([1, 3]);
  });
  it("fecha larga en español", () => {
    expect(fechaLarga("2026-03-05")).toBe("jueves 5 de marzo");
    expect(fechaLarga("2026-03-01")).toBe("domingo 1 de marzo");
  });
});
