import { describe, expect, it } from "vitest";
import {
  NECESIDADES,
  TASAS_POR_HORA,
  VALOR_INICIAL,
  aplicarAccion,
  decaer,
  estadoInicial,
  leerEstado,
  necesidadMasBaja,
  nivel,
  ordenarPorUrgencia,
  serializarEstado,
  type EstadoNecesidades,
} from "./necesidades";

const HORA = 60 * 60 * 1000;
const T0 = Date.UTC(2026, 11, 10, 12);

function estado(valores: Partial<EstadoNecesidades["valores"]>, actualizadoEn = T0): EstadoNecesidades {
  return { valores: { comida: 80, actividad: 80, higiene: 80, carino: 80, ...valores }, actualizadoEn };
}

describe("estadoInicial", () => {
  it("pone todas las necesidades en el valor inicial con la marca de tiempo dada", () => {
    const e = estadoInicial(T0);
    expect(e.actualizadoEn).toBe(T0);
    for (const n of NECESIDADES) expect(e.valores[n]).toBe(VALOR_INICIAL);
  });
});

describe("decaer", () => {
  it("resta la tasa por hora según el tiempo transcurrido", () => {
    const e = decaer(estadoInicial(T0), T0 + 2 * HORA);
    for (const n of NECESIDADES) expect(e.valores[n]).toBeCloseTo(VALOR_INICIAL - 2 * TASAS_POR_HORA[n]);
    expect(e.actualizadoEn).toBe(T0 + 2 * HORA);
  });

  it("no baja de 0 tras mucho tiempo", () => {
    const e = decaer(estadoInicial(T0), T0 + 1000 * HORA);
    for (const n of NECESIDADES) expect(e.valores[n]).toBe(0);
  });

  it("no cambia nada si el reloj retrocedió", () => {
    const e = decaer(estadoInicial(T0), T0 - 5 * HORA);
    for (const n of NECESIDADES) expect(e.valores[n]).toBe(VALOR_INICIAL);
    expect(e.actualizadoEn).toBe(T0);
  });

  it("no muta el estado original", () => {
    const original = estadoInicial(T0);
    decaer(original, T0 + HORA);
    expect(original.valores.comida).toBe(VALOR_INICIAL);
  });

  it("la higiene baja más lento que la comida", () => {
    const e = decaer(estadoInicial(T0), T0 + 10 * HORA);
    expect(e.valores.higiene).toBeGreaterThan(e.valores.comida);
  });
});

describe("aplicarAccion", () => {
  it("sube la necesidad atendida", () => {
    const e = aplicarAccion(estado({ comida: 10 }), "comida", T0);
    expect(e.valores.comida).toBe(50);
  });

  it("no pasa de 100", () => {
    const e = aplicarAccion(estado({ carino: 95 }), "carino", T0);
    expect(e.valores.carino).toBe(100);
  });

  it("pasear sube la actividad y baja un poco comida e higiene", () => {
    const e = aplicarAccion(estado({}), "actividad", T0);
    expect(e.valores.actividad).toBe(100);
    expect(e.valores.comida).toBe(75);
    expect(e.valores.higiene).toBe(75);
    expect(e.valores.carino).toBe(80);
  });

  it("los efectos negativos no bajan de 0", () => {
    const e = aplicarAccion(estado({ comida: 2, higiene: 0 }), "actividad", T0);
    expect(e.valores.comida).toBe(0);
    expect(e.valores.higiene).toBe(0);
  });

  it("aplica primero el decaimiento hasta ahora", () => {
    const e = aplicarAccion(estado({ higiene: 20 }), "higiene", T0 + 4 * HORA);
    expect(e.valores.higiene).toBeCloseTo(20 - 4 * TASAS_POR_HORA.higiene + 60);
    expect(e.actualizadoEn).toBe(T0 + 4 * HORA);
  });
});

describe("nivel", () => {
  it.each([
    [100, "bien"],
    [60, "bien"],
    [59.9, "regular"],
    [30, "regular"],
    [29, "bajo"],
    [0, "bajo"],
  ] as const)("%d → %s", (valor, esperado) => {
    expect(nivel(valor)).toBe(esperado);
  });
});

describe("ordenarPorUrgencia / necesidadMasBaja", () => {
  it("ordena de la más baja a la más alta", () => {
    const orden = ordenarPorUrgencia({ comida: 50, actividad: 10, higiene: 90, carino: 30 });
    expect(orden).toEqual(["actividad", "carino", "comida", "higiene"]);
  });

  it("en empate respeta el orden de NECESIDADES", () => {
    expect(necesidadMasBaja({ comida: 40, actividad: 40, higiene: 40, carino: 40 })).toBe("comida");
    expect(necesidadMasBaja({ comida: 41, actividad: 40, higiene: 40, carino: 40 })).toBe("actividad");
  });
});

describe("serializarEstado / leerEstado", () => {
  it("ida y vuelta conserva el estado", () => {
    const e = estado({ comida: 12.5, carino: 99 }, T0 - HORA);
    expect(leerEstado(serializarEstado(e), T0)).toEqual(e);
  });

  it.each([null, undefined, "", "{no es json", "123", "null", '"texto"'])(
    "texto inválido (%s) → estado inicial",
    (texto) => {
      expect(leerEstado(texto, T0)).toEqual(estadoInicial(T0));
    },
  );

  it("sin marca de tiempo válida → estado inicial", () => {
    expect(leerEstado(JSON.stringify({ valores: { comida: 1 } }), T0)).toEqual(estadoInicial(T0));
    expect(leerEstado(JSON.stringify({ valores: {}, actualizadoEn: "ayer" }), T0)).toEqual(estadoInicial(T0));
  });

  it("sin valores → estado inicial", () => {
    expect(leerEstado(JSON.stringify({ actualizadoEn: T0 }), T0)).toEqual(estadoInicial(T0));
  });

  it("limita valores fuera de rango y completa los que faltan", () => {
    const texto = JSON.stringify({ valores: { comida: 500, actividad: -3, higiene: "x" }, actualizadoEn: T0 - HORA });
    expect(leerEstado(texto, T0)).toEqual({
      valores: { comida: 100, actividad: 0, higiene: VALOR_INICIAL, carino: VALOR_INICIAL },
      actualizadoEn: T0 - HORA,
    });
  });
});
