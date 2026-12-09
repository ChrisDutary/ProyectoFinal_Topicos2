import { describe, expect, it } from "vitest";
import { REGLA_DOSIS_UNICA, REGLA_SERIE_3 } from "./__fixtures__";
import {
  calcularProximaFecha,
  diferenciaEnDias,
  edadEnSemanas,
  esFechaISO,
  hoyISO,
  recalcularSerie,
  sumarMeses,
  sumarSemanas,
} from "./fechas";

describe("hoyISO", () => {
  it("devuelve la fecha en America/Panama (UTC-5) y no en UTC", () => {
    // 2026-03-01 03:00 UTC = 2026-02-28 22:00 en Panamá
    expect(hoyISO(new Date("2026-03-01T03:00:00Z"))).toBe("2026-02-28");
  });

  it("devuelve el mismo día cuando en Panamá ya es ese día", () => {
    expect(hoyISO(new Date("2026-03-01T05:00:00Z"))).toBe("2026-03-01");
  });

  it("usa formato YYYY-MM-DD con ceros a la izquierda", () => {
    expect(hoyISO(new Date("2026-01-05T17:00:00Z"))).toBe("2026-01-05");
  });

  it("sin argumento usa el reloj actual y devuelve una fecha válida", () => {
    expect(esFechaISO(hoyISO())).toBe(true);
  });
});

describe("esFechaISO", () => {
  it.each(["2026-01-31", "2024-02-29", "2000-02-29", "1999-12-31"])("acepta %s", (valor) => {
    expect(esFechaISO(valor)).toBe(true);
  });

  it.each([
    "2025-02-29", // no bisiesto
    "1900-02-29", // múltiplo de 100 no bisiesto
    "2026-13-01",
    "2026-00-10",
    "2026-04-31",
    "2026-01-00",
    "2026-1-5",
    "26-01-05",
    "2026/01/05",
    "2026-01-05T00:00:00Z",
    "",
    "hola",
  ])("rechaza %j", (valor) => {
    expect(esFechaISO(valor)).toBe(false);
  });
});

describe("sumarMeses", () => {
  it("suma meses en el caso simple", () => {
    expect(sumarMeses("2026-01-15", 1)).toBe("2026-02-15");
  });

  it("31-ene + 1 en año no bisiesto → 28-feb", () => {
    expect(sumarMeses("2025-01-31", 1)).toBe("2025-02-28");
  });

  it("31-ene + 1 en año bisiesto → 29-feb", () => {
    expect(sumarMeses("2024-01-31", 1)).toBe("2024-02-29");
  });

  it("29-feb-2024 + 12 → 28-feb-2025", () => {
    expect(sumarMeses("2024-02-29", 12)).toBe("2025-02-28");
  });

  it("29-feb-2024 + 48 → 29-feb-2028 (bisiesto)", () => {
    expect(sumarMeses("2024-02-29", 48)).toBe("2028-02-29");
  });

  it("31-mar + 1 → 30-abr", () => {
    expect(sumarMeses("2026-03-31", 1)).toBe("2026-04-30");
  });

  it("cruza de año", () => {
    expect(sumarMeses("2026-11-30", 3)).toBe("2027-02-28");
    expect(sumarMeses("2026-12-15", 1)).toBe("2027-01-15");
  });

  it("acepta 0 y meses negativos", () => {
    expect(sumarMeses("2026-05-10", 0)).toBe("2026-05-10");
    expect(sumarMeses("2026-01-31", -2)).toBe("2025-11-30");
  });
});

describe("sumarSemanas", () => {
  it("suma 7 días por semana", () => {
    expect(sumarSemanas("2026-01-01", 3)).toBe("2026-01-22");
  });

  it("cruza mes, año y 29 de febrero", () => {
    expect(sumarSemanas("2026-12-25", 1)).toBe("2027-01-01");
    expect(sumarSemanas("2024-02-26", 1)).toBe("2024-03-04");
  });

  it("acepta semanas negativas", () => {
    expect(sumarSemanas("2026-01-08", -1)).toBe("2026-01-01");
  });
});

describe("diferenciaEnDias", () => {
  it("es 0 para la misma fecha", () => {
    expect(diferenciaEnDias("2026-06-01", "2026-06-01")).toBe(0);
  });

  it("es positiva hacia el futuro y negativa hacia el pasado", () => {
    expect(diferenciaEnDias("2026-06-01", "2026-06-16")).toBe(15);
    expect(diferenciaEnDias("2026-06-16", "2026-06-01")).toBe(-15);
  });

  it("cuenta el 29 de febrero y cruza de año", () => {
    expect(diferenciaEnDias("2024-02-28", "2024-03-01")).toBe(2);
    expect(diferenciaEnDias("2025-12-31", "2026-01-01")).toBe(1);
    expect(diferenciaEnDias("2025-01-01", "2026-01-01")).toBe(365);
  });
});

describe("edadEnSemanas", () => {
  it("cuenta solo semanas completas", () => {
    expect(edadEnSemanas("2026-01-01", "2026-01-07")).toBe(0);
    expect(edadEnSemanas("2026-01-01", "2026-01-08")).toBe(1);
    expect(edadEnSemanas("2026-01-01", "2026-03-26")).toBe(12);
  });

  it("devuelve 0 si la fecha de nacimiento es posterior a hoy", () => {
    expect(edadEnSemanas("2026-02-01", "2026-01-01")).toBe(0);
  });
});

describe("calcularProximaFecha", () => {
  it("dosis 1 y 2 de una serie de 3 → + intervalo inicial en semanas", () => {
    expect(calcularProximaFecha("2026-01-01", 1, REGLA_SERIE_3)).toBe("2026-01-22");
    expect(calcularProximaFecha("2026-01-22", 2, REGLA_SERIE_3)).toBe("2026-02-12");
  });

  it("dosis 3 (última de la serie) → + intervalo de refuerzo en meses", () => {
    expect(calcularProximaFecha("2026-02-12", 3, REGLA_SERIE_3)).toBe("2027-02-12");
  });

  it("refuerzos posteriores (dosis 4+) → + intervalo de refuerzo", () => {
    expect(calcularProximaFecha("2027-02-12", 4, REGLA_SERIE_3)).toBe("2028-02-12");
  });

  it("vacuna de dosis única → refuerzo desde la dosis 1", () => {
    expect(calcularProximaFecha("2024-02-29", 1, REGLA_DOSIS_UNICA)).toBe("2025-02-28");
  });

  it("lanza error si la serie no tiene intervalo inicial (dato inválido)", () => {
    expect(() =>
      calcularProximaFecha("2026-01-01", 1, { ...REGLA_SERIE_3, intervalo_inicial_semanas: null }),
    ).toThrow(/intervalo_inicial_semanas/);
  });
});

describe("recalcularSerie", () => {
  it("serie de 3 dosis + refuerzo en orden", () => {
    const serie = recalcularSerie(
      [
        { id: "a", fecha_aplicacion: "2026-01-01" },
        { id: "b", fecha_aplicacion: "2026-01-22" },
        { id: "c", fecha_aplicacion: "2026-02-12" },
        { id: "d", fecha_aplicacion: "2027-02-10" },
      ],
      REGLA_SERIE_3,
    );
    expect(serie).toEqual([
      { id: "a", numeroDosis: 1, proxima_fecha: "2026-01-22" },
      { id: "b", numeroDosis: 2, proxima_fecha: "2026-02-12" },
      { id: "c", numeroDosis: 3, proxima_fecha: "2027-02-12" },
      { id: "d", numeroDosis: 4, proxima_fecha: "2028-02-10" },
    ]);
  });

  it("ordena aplicaciones desordenadas por fecha", () => {
    const serie = recalcularSerie(
      [
        { id: "c", fecha_aplicacion: "2026-02-12" },
        { id: "a", fecha_aplicacion: "2026-01-01" },
        { id: "b", fecha_aplicacion: "2026-01-22" },
      ],
      REGLA_SERIE_3,
    );
    expect(serie.map((s) => [s.id, s.numeroDosis])).toEqual([
      ["a", 1],
      ["b", 2],
      ["c", 3],
    ]);
  });

  it("desempata por id cuando dos aplicaciones tienen la misma fecha", () => {
    const serie = recalcularSerie(
      [
        { id: "z", fecha_aplicacion: "2026-01-01" },
        { id: "k", fecha_aplicacion: "2026-01-01" },
      ],
      REGLA_SERIE_3,
    );
    expect(serie.map((s) => s.id)).toEqual(["k", "z"]);
    expect(serie[0].numeroDosis).toBe(1);
    expect(serie[1].numeroDosis).toBe(2);
  });

  it("no muta el arreglo de entrada", () => {
    const entrada = [
      { id: "b", fecha_aplicacion: "2026-02-01" },
      { id: "a", fecha_aplicacion: "2026-01-01" },
    ];
    recalcularSerie(entrada, REGLA_SERIE_3);
    expect(entrada[0].id).toBe("b");
  });

  it("serie vacía → arreglo vacío", () => {
    expect(recalcularSerie([], REGLA_SERIE_3)).toEqual([]);
  });
});
