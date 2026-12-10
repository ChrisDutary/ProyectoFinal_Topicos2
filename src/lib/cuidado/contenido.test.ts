import { describe, expect, it } from "vitest";
import { DESTACADOS, ELEMENTOS_CUIDADO } from "./contenido";
import { TAREAS_SEMANA } from "./checklist";
import { ESPECIES, PESTANAS, destacadoDe, elementoPorId, elementosDe } from "./filtros";
import { ILUSTRACIONES } from "./tipos";

const especies = ESPECIES.map((e) => e.id);
const pestanas = PESTANAS.map((p) => p.id);

/** Busca emojis (pictogramas Unicode) en un texto. */
const EMOJI = /\p{Extended_Pictographic}/u;

function textosDe(e: (typeof ELEMENTOS_CUIDADO)[number]): string[] {
  const base = [e.titulo, e.resumen];
  return e.tipo === "guia"
    ? [...base, e.frecuencia, ...e.materiales, ...e.pasos, ...e.consejos]
    : base;
}

describe("contenido de cuidado", () => {
  it("los ids son únicos", () => {
    const ids = ELEMENTOS_CUIDADO.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("cada guía tiene frecuencia, materiales, pasos y consejos", () => {
    for (const e of ELEMENTOS_CUIDADO) {
      expect(e.titulo.trim(), e.id).not.toBe("");
      expect(e.resumen.trim(), e.id).not.toBe("");
      expect(e.especies.length, e.id).toBeGreaterThan(0);
      if (e.tipo === "guia") {
        expect(e.frecuencia.trim(), e.id).not.toBe("");
        expect(e.materiales.length, e.id).toBeGreaterThan(0);
        expect(e.pasos.length, e.id).toBeGreaterThanOrEqual(2);
        expect(e.consejos.length, e.id).toBeGreaterThan(0);
        for (const t of [...e.materiales, ...e.pasos, ...e.consejos]) expect(t.trim()).not.toBe("");
      }
    }
  });

  it("usa solo ilustraciones conocidas", () => {
    const conocidas = new Set<string>(ILUSTRACIONES);
    for (const e of ELEMENTOS_CUIDADO) expect(conocidas.has(e.ilustracion), e.id).toBe(true);
    for (const d of DESTACADOS) expect(conocidas.has(d.ilustracion)).toBe(true);
  });

  it("no contiene emojis", () => {
    for (const e of ELEMENTOS_CUIDADO) for (const t of textosDe(e)) expect(EMOJI.test(t), t).toBe(false);
  });

  it("cubre ambas especies en todas las pestañas", () => {
    for (const especie of especies) {
      for (const pestana of pestanas) {
        expect(elementosDe(especie, pestana).length, `${especie}/${pestana}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("hay exactamente un destacado por especie y pestaña, y apunta a una guía válida", () => {
    for (const especie of especies) {
      for (const pestana of pestanas) {
        const coincidencias = DESTACADOS.filter((d) => d.especie === especie && d.pestana === pestana);
        expect(coincidencias).toHaveLength(1);
        const guia = elementoPorId(coincidencias[0].guiaId);
        expect(guia?.tipo).toBe("guia");
        expect(guia?.especies).toContain(especie);
        expect(guia?.pestana).toBe(pestana);
      }
    }
  });

  it("la grilla no repite la guía destacada ni ilustraciones", () => {
    for (const especie of especies) {
      for (const pestana of pestanas) {
        const grilla = elementosDe(especie, pestana);
        const destacado = destacadoDe(especie, pestana);
        expect(grilla.some((e) => e.id === destacado?.guiaId)).toBe(false);
        const ilus = grilla.map((e) => e.ilustracion);
        expect(new Set(ilus).size, `${especie}/${pestana}`).toBe(ilus.length);
      }
    }
  });

  it("la lista de verificación está en Aseo para ambas especies", () => {
    for (const especie of especies) {
      expect(elementosDe(especie, "aseo").some((e) => e.tipo === "checklist")).toBe(true);
    }
  });

  it("incluye guías específicas de gato (arenero y bolas de pelo)", () => {
    const gato = elementosDe("gato", "aseo").map((e) => e.id);
    expect(gato).toContain("arenero");
    expect(gato).toContain("bolas-pelo");
    expect(elementosDe("perro", "aseo").map((e) => e.id)).not.toContain("arenero");
  });

  it("las tareas semanales tienen ids únicos por especie", () => {
    for (const especie of especies) {
      const tareas = TAREAS_SEMANA[especie];
      expect(tareas.length).toBeGreaterThanOrEqual(5);
      expect(new Set(tareas.map((t) => t.id)).size).toBe(tareas.length);
      for (const t of tareas) {
        expect(t.texto.trim()).not.toBe("");
        expect(EMOJI.test(t.texto + t.detalle)).toBe(false);
      }
    }
  });
});
