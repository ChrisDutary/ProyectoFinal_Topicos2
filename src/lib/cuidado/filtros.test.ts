import { describe, expect, it } from "vitest";
import {
  alternarFavorito,
  elementoPorId,
  elementosDe,
  especieInicial,
  mascotaDeEspecie,
  parsearFavoritos,
} from "./filtros";
import type { ElementoCuidado } from "./tipos";

const m = (nombre: string, especie: "perro" | "gato", principal = false) => ({ nombre, especie, principal });

describe("especieInicial", () => {
  it("usa la mascota principal", () => {
    expect(especieInicial([m("Max", "perro"), m("Luna", "gato", true)])).toBe("gato");
  });
  it("si no hay principal, usa la primera", () => {
    expect(especieInicial([m("Luna", "gato"), m("Max", "perro")])).toBe("gato");
  });
  it("sin mascotas, perro", () => {
    expect(especieInicial([])).toBe("perro");
  });
});

describe("mascotaDeEspecie", () => {
  const lista = [m("Ana", "perro"), m("Bobi", "perro", true), m("Cleo", "gato")];
  it("prefiere la principal de esa especie", () => {
    expect(mascotaDeEspecie(lista, "perro")?.nombre).toBe("Bobi");
  });
  it("si la principal es de otra especie, toma la primera", () => {
    expect(mascotaDeEspecie(lista, "gato")?.nombre).toBe("Cleo");
  });
  it("undefined si no hay de esa especie", () => {
    expect(mascotaDeEspecie([m("Ana", "perro")], "gato")).toBeUndefined();
  });
});

describe("elementosDe", () => {
  const propios: ElementoCuidado[] = [
    { id: "a", tipo: "checklist", titulo: "A", resumen: "r", pestana: "aseo", especies: ["perro"], ilustracion: "bano", color: "lila" },
    { id: "b", tipo: "checklist", titulo: "B", resumen: "r", pestana: "aseo", especies: ["gato"], ilustracion: "bano", color: "lila" },
    { id: "c", tipo: "checklist", titulo: "C", resumen: "r", pestana: "salud", especies: ["perro", "gato"], ilustracion: "bano", color: "lila" },
  ];
  it("filtra por especie y pestaña conservando el orden", () => {
    expect(elementosDe("perro", "aseo", propios, []).map((e) => e.id)).toEqual(["a"]);
    expect(elementosDe("gato", "salud", propios, []).map((e) => e.id)).toEqual(["c"]);
  });
  it("excluye la guía destacada", () => {
    const destacados = [{ pestana: "aseo", especie: "perro", titulo: "x", color: "celeste", ilustracion: "bano", guiaId: "a" }] as const;
    expect(elementosDe("perro", "aseo", propios, destacados)).toEqual([]);
  });
  it("elementoPorId", () => {
    expect(elementoPorId("b", propios)?.titulo).toBe("B");
    expect(elementoPorId("zzz", propios)).toBeUndefined();
  });
});

describe("favoritos", () => {
  it("parsea listas válidas y descarta basura", () => {
    expect(parsearFavoritos('["a","b","a",3]')).toEqual(["a", "b"]);
    expect(parsearFavoritos("no es json")).toEqual([]);
    expect(parsearFavoritos('{"a":1}')).toEqual([]);
    expect(parsearFavoritos(null)).toEqual([]);
  });
  it("alterna", () => {
    expect(alternarFavorito(["a"], "b")).toEqual(["a", "b"]);
    expect(alternarFavorito(["a", "b"], "a")).toEqual(["b"]);
  });
});
