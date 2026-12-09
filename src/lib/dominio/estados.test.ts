import { describe, expect, it } from "vitest";
import { crearAplicacion, crearDetalle } from "./__fixtures__";
import { alertas, calcularEstado, conEstado, DIAS_ALERTA, ultimasAplicaciones } from "./estados";

const HOY = "2026-06-01";

describe("calcularEstado", () => {
  it("DIAS_ALERTA es 15", () => {
    expect(DIAS_ALERTA).toBe(15);
  });

  it("proxima_fecha ayer → vencida", () => {
    expect(calcularEstado("2026-05-31", HOY)).toBe("vencida");
  });

  it("proxima_fecha igual a hoy (día 0) → proxima", () => {
    expect(calcularEstado(HOY, HOY)).toBe("proxima");
  });

  it("exactamente 15 días → proxima (límite inclusivo)", () => {
    expect(calcularEstado("2026-06-16", HOY)).toBe("proxima");
  });

  it("16 días → al_dia", () => {
    expect(calcularEstado("2026-06-17", HOY)).toBe("al_dia");
  });

  it("funciona cruzando de año", () => {
    expect(calcularEstado("2027-01-05", "2026-12-25")).toBe("proxima");
    expect(calcularEstado("2026-12-31", "2027-01-01")).toBe("vencida");
  });
});

describe("ultimasAplicaciones", () => {
  it("deja solo la más reciente por (mascota, vacuna)", () => {
    const vieja = crearAplicacion({ id: "a1", fecha_aplicacion: "2025-01-01" });
    const nueva = crearAplicacion({ id: "a2", fecha_aplicacion: "2026-01-01" });
    expect(ultimasAplicaciones([nueva, vieja])).toEqual([nueva]);
  });

  it("separa por mascota y por vacuna", () => {
    const a = crearAplicacion({ mascota_id: "m1", vacuna_id: "v1" });
    const b = crearAplicacion({ mascota_id: "m2", vacuna_id: "v1" });
    const c = crearAplicacion({ mascota_id: "m1", vacuna_id: "v2" });
    expect(ultimasAplicaciones([a, b, c])).toHaveLength(3);
  });

  it("en empate de fecha gana el id mayor (misma regla que recalcularSerie)", () => {
    const a = crearAplicacion({ id: "a", fecha_aplicacion: "2026-01-01" });
    const b = crearAplicacion({ id: "b", fecha_aplicacion: "2026-01-01" });
    expect(ultimasAplicaciones([b, a])).toEqual([b]);
    expect(ultimasAplicaciones([a, b])).toEqual([b]);
  });

  it("conserva el orden de entrada y el tipo extendido", () => {
    const d1 = crearDetalle({ mascota_id: "m2", mascota_nombre: "Michi" });
    const d2 = crearDetalle({ mascota_id: "m1" });
    const res = ultimasAplicaciones([d1, d2]);
    expect(res).toEqual([d1, d2]);
    expect(res[0].mascota_nombre).toBe("Michi");
  });

  it("lista vacía → vacía", () => {
    expect(ultimasAplicaciones([])).toEqual([]);
  });
});

describe("conEstado", () => {
  it("agrega estado y diasRestantes sin filtrar", () => {
    const res = conEstado(
      [
        crearDetalle({ id: "x", proxima_fecha: "2026-05-20" }),
        crearDetalle({ id: "x", proxima_fecha: "2026-06-10" }),
        crearDetalle({ id: "x", proxima_fecha: "2026-12-01" }),
      ],
      HOY,
    );
    expect(res.map((r) => [r.estado, r.diasRestantes])).toEqual([
      ["vencida", -12],
      ["proxima", 9],
      ["al_dia", 183],
    ]);
    expect(res[0].mascota_nombre).toBe("Firulais");
  });
});

describe("alertas", () => {
  it("devuelve solo próximas y vencidas de las últimas aplicaciones, ordenadas por proxima_fecha", () => {
    const reemplazadaVencida = crearDetalle({
      id: "r1",
      vacuna_id: "v1",
      fecha_aplicacion: "2025-01-01",
      proxima_fecha: "2026-01-01",
    });
    const actualAlDia = crearDetalle({
      id: "r2",
      vacuna_id: "v1",
      fecha_aplicacion: "2026-01-01",
      proxima_fecha: "2027-01-01",
    });
    const proxima = crearDetalle({ id: "p", vacuna_id: "v2", proxima_fecha: "2026-06-10" });
    const vencida = crearDetalle({ id: "v", vacuna_id: "v3", proxima_fecha: "2026-05-01" });
    const res = alertas([proxima, reemplazadaVencida, actualAlDia, vencida], HOY);
    expect(res.map((r) => r.id)).toEqual(["v", "p"]);
    expect(res[0].estado).toBe("vencida");
    expect(res[1].estado).toBe("proxima");
  });

  it("sin alertas → vacío", () => {
    expect(alertas([crearDetalle({ proxima_fecha: "2027-01-01" })], HOY)).toEqual([]);
  });
});
