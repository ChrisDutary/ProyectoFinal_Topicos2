import { describe, expect, it } from "vitest";
import {
  MAX_AVISOS,
  avisosPorMascota,
  claveNecesidades,
  elegirPrincipal,
  ordenarCandidatas,
  resolverCompanera,
} from "./seleccion";

const m = (id: string, created_at: string, principal = false) => ({ id, created_at, principal });

describe("elegirPrincipal / ordenarCandidatas", () => {
  it("sin mascotas → null", () => {
    expect(elegirPrincipal([])).toBeNull();
  });

  it("gana la marcada como principal", () => {
    const lista = [m("a", "2025-01-01"), m("b", "2026-01-01", true), m("c", "2024-01-01")];
    expect(elegirPrincipal(lista)?.id).toBe("b");
  });

  it("si ninguna es principal, la registrada primero", () => {
    const lista = [m("a", "2025-01-01"), m("b", "2026-01-01"), m("c", "2024-06-01")];
    expect(elegirPrincipal(lista)?.id).toBe("c");
    expect(ordenarCandidatas(lista).map((x) => x.id)).toEqual(["c", "a", "b"]);
  });

  it("en empate de fecha ordena por id y no muta la entrada", () => {
    const lista = [m("b", "2025-01-01"), m("a", "2025-01-01"), m("a", "2025-01-01")];
    expect(ordenarCandidatas(lista).map((x) => x.id)).toEqual(["a", "a", "b"]);
    expect(lista[0].id).toBe("b");
  });
});

describe("resolverCompanera", () => {
  it("usa la guardada si existe", () => {
    expect(resolverCompanera(["a", "b"], "b", "a")).toBe("b");
  });
  it("vuelve a la principal si la guardada no existe o no hay", () => {
    expect(resolverCompanera(["a", "b"], "z", "a")).toBe("a");
    expect(resolverCompanera(["a", "b"], null, "a")).toBe("a");
    expect(resolverCompanera(["a", "b"], undefined, "b")).toBe("b");
  });
});

describe("claveNecesidades", () => {
  it("incluye el id de la mascota", () => {
    expect(claveNecesidades("m1")).toBe("vacupet:companero:necesidades:m1");
  });
});

describe("avisosPorMascota", () => {
  const a = (mascota_id: string, vacuna_nombre: string, estado: "vencida" | "proxima" | "al_dia", diasRestantes: number) => ({
    mascota_id,
    vacuna_nombre,
    estado,
    diasRestantes,
  });

  it("agrupa por mascota, ignora al día y ordena vencidas primero", () => {
    const r = avisosPorMascota([
      a("m1", "Parvovirus", "proxima", 3),
      a("m2", "Rabia", "proxima", 8),
      a("m1", "Rabia", "vencida", -4),
      a("m1", "Moquillo", "al_dia", 90),
    ]);
    expect(r).toEqual({
      m1: [
        { vacuna: "Rabia", estado: "vencida", diasRestantes: -4 },
        { vacuna: "Parvovirus", estado: "proxima", diasRestantes: 3 },
      ],
      m2: [{ vacuna: "Rabia", estado: "proxima", diasRestantes: 8 }],
    });
  });

  it(`limita a ${MAX_AVISOS} avisos por mascota`, () => {
    const r = avisosPorMascota([1, 2, 3, 4, 5].map((d) => a("m1", `V${d}`, "proxima", d)));
    expect(r.m1).toHaveLength(MAX_AVISOS);
    expect(r.m1.map((x) => x.vacuna)).toEqual(["V1", "V2", "V3"]);
  });

  it("sin alertas → objeto vacío", () => {
    expect(avisosPorMascota([])).toEqual({});
  });
});
