import { describe, expect, it } from "vitest";
import {
  alternarTarea,
  claveChecklist,
  inicioSemana,
  parsearChecklist,
  progresoChecklist,
} from "./checklist";

describe("inicioSemana", () => {
  it("devuelve el lunes de la semana", () => {
    expect(inicioSemana("2026-12-10")).toBe("2026-12-07"); // jueves
    expect(inicioSemana("2026-12-07")).toBe("2026-12-07"); // lunes
    expect(inicioSemana("2026-12-13")).toBe("2026-12-07"); // domingo
  });
  it("cruza meses y años", () => {
    expect(inicioSemana("2027-01-01")).toBe("2026-12-28");
  });
});

describe("parsearChecklist", () => {
  const ids = ["a", "b", "c"];
  it("lee el progreso de la semana actual y filtra ids desconocidos", () => {
    const crudo = JSON.stringify({ semana: "2026-12-07", hechas: ["a", "x", "a", "c"] });
    expect(parsearChecklist(crudo, "2026-12-07", ids)).toEqual({ semana: "2026-12-07", hechas: ["a", "c"] });
  });
  it("reinicia si es de otra semana", () => {
    const crudo = JSON.stringify({ semana: "2026-11-30", hechas: ["a"] });
    expect(parsearChecklist(crudo, "2026-12-07", ids).hechas).toEqual([]);
  });
  it("tolera valores vacíos o corruptos", () => {
    for (const crudo of [null, "", "{", "[]", "null", '{"semana":"2026-12-07","hechas":"a"}']) {
      expect(parsearChecklist(crudo, "2026-12-07", ids)).toEqual({ semana: "2026-12-07", hechas: [] });
    }
  });
});

describe("alternarTarea y progreso", () => {
  it("marca y desmarca", () => {
    const e1 = alternarTarea({ semana: "s", hechas: [] }, "a");
    expect(e1.hechas).toEqual(["a"]);
    expect(alternarTarea(e1, "a").hechas).toEqual([]);
  });
  it("calcula el porcentaje", () => {
    expect(progresoChecklist({ semana: "s", hechas: ["a"] }, 4)).toBe(25);
    expect(progresoChecklist({ semana: "s", hechas: [] }, 0)).toBe(0);
  });
  it("clave por especie", () => {
    expect(claveChecklist("gato")).not.toBe(claveChecklist("perro"));
  });
});
