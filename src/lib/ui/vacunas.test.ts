import { describe, expect, it } from "vitest";
import type { VacunaAplicada } from "@/types/dominio";
import {
  describirIntervalos,
  edadMinimaLegible,
  motivoLegible,
  prepararHistorial,
  textoDias,
  vistaPreviaProximaFecha,
} from "./vacunas";

function ap(p: Partial<VacunaAplicada> & Pick<VacunaAplicada, "id" | "fecha_aplicacion">): VacunaAplicada {
  return {
    user_id: "u",
    mascota_id: "m1",
    vacuna_id: "dhpp",
    proxima_fecha: "2027-01-01",
    veterinario: null,
    lote: null,
    costo: null,
    observaciones: null,
    created_at: "",
    updated_at: "",
    ...p,
  };
}

const DHPP = { id: "dhpp", dosis_iniciales: 3, intervalo_inicial_semanas: 3, intervalo_refuerzo_meses: 12 };
const RABIA = { id: "rabia", dosis_iniciales: 1, intervalo_inicial_semanas: null, intervalo_refuerzo_meses: 12 };

describe("prepararHistorial", () => {
  const hoy = "2026-12-08";
  const lista = [
    ap({ id: "b", fecha_aplicacion: "2026-02-16", proxima_fecha: "2026-12-10" }),
    ap({ id: "r", vacuna_id: "rabia", fecha_aplicacion: "2026-01-10", proxima_fecha: "2026-11-01" }),
    ap({ id: "a", fecha_aplicacion: "2026-01-05", proxima_fecha: "2026-01-26" }),
  ];
  const filas = prepararHistorial(lista, hoy);

  it("ordena de la más reciente a la más antigua", () => {
    expect(filas.map((f) => f.id)).toEqual(["b", "r", "a"]);
  });
  it("numera dosis por vacuna", () => {
    expect(filas.find((f) => f.id === "a")!.numeroDosis).toBe(1);
    expect(filas.find((f) => f.id === "b")!.numeroDosis).toBe(2);
    expect(filas.find((f) => f.id === "r")!.numeroDosis).toBe(1);
  });
  it("solo la última de cada vacuna tiene estado", () => {
    expect(filas.find((f) => f.id === "a")).toMatchObject({ esUltima: false, estado: null });
    expect(filas.find((f) => f.id === "b")).toMatchObject({ esUltima: true, estado: "proxima" });
    expect(filas.find((f) => f.id === "r")).toMatchObject({ esUltima: true, estado: "vencida" });
  });
  it("lista vacía", () => {
    expect(prepararHistorial([], hoy)).toEqual([]);
  });
});

describe("textoDias", () => {
  it.each([
    [0, "Vence hoy"],
    [1, "Vence mañana"],
    [5, "Faltan 5 días"],
    [-1, "1 día de atraso"],
    [-12, "12 días de atraso"],
  ])("%i → %s", (d, t) => expect(textoDias(d)).toBe(t));
});

describe("describirIntervalos / edadMinimaLegible", () => {
  it("serie y dosis única", () => {
    expect(describirIntervalos(DHPP)).toBe("3 dosis iniciales cada 3 semanas · refuerzo cada 12 meses");
    expect(describirIntervalos({ ...RABIA, intervalo_refuerzo_meses: 1 })).toBe(
      "Dosis única inicial · refuerzo cada 1 mes",
    );
  });
  it("edad mínima", () => {
    expect(edadMinimaLegible(0)).toBe("Desde el nacimiento");
    expect(edadMinimaLegible(12)).toBe("Desde las 12 semanas");
  });
});

describe("motivoLegible", () => {
  it("cada motivo", () => {
    expect(motivoLegible({ motivo: "sin_aplicar", dosisAplicadas: 0, dosisRequeridas: 3 })).toBe("Sin aplicar");
    expect(motivoLegible({ motivo: "serie_incompleta", dosisAplicadas: 1, dosisRequeridas: 3 })).toBe(
      "Serie incompleta (1 de 3 dosis)",
    );
    expect(motivoLegible({ motivo: "refuerzo_vencido", dosisAplicadas: 3, dosisRequeridas: 3 })).toBe(
      "Refuerzo vencido",
    );
    expect(motivoLegible({ dosisAplicadas: 3, dosisRequeridas: 3 })).toBe("");
  });
});

describe("vistaPreviaProximaFecha", () => {
  const aplicaciones = [
    { id: "a", vacuna_id: "dhpp", fecha_aplicacion: "2026-01-05" },
    { id: "b", vacuna_id: "dhpp", fecha_aplicacion: "2026-01-26" },
    { id: "r", vacuna_id: "rabia", fecha_aplicacion: "2026-01-01" },
  ];
  it("primera dosis de una serie → +semanas", () => {
    expect(vistaPreviaProximaFecha({ vacuna: DHPP, fechaAplicacion: "2026-01-05", aplicaciones: [] })).toEqual({
      numeroDosis: 1,
      proximaFecha: "2026-01-26",
    });
  });
  it("tercera dosis → refuerzo en meses", () => {
    expect(vistaPreviaProximaFecha({ vacuna: DHPP, fechaAplicacion: "2026-02-16", aplicaciones })).toEqual({
      numeroDosis: 3,
      proximaFecha: "2027-02-16",
    });
  });
  it("al editar no cuenta la propia aplicación", () => {
    expect(
      vistaPreviaProximaFecha({ vacuna: DHPP, fechaAplicacion: "2026-01-26", aplicaciones, idEditando: "b" }),
    ).toEqual({ numeroDosis: 2, proximaFecha: "2026-02-16" });
  });
  it("dosis única", () => {
    expect(vistaPreviaProximaFecha({ vacuna: RABIA, fechaAplicacion: "2026-03-10", aplicaciones: [] })).toEqual({
      numeroDosis: 1,
      proximaFecha: "2027-03-10",
    });
  });
  it("fecha inválida o regla corrupta → null", () => {
    expect(vistaPreviaProximaFecha({ vacuna: DHPP, fechaAplicacion: "", aplicaciones })).toBeNull();
    expect(
      vistaPreviaProximaFecha({
        vacuna: { ...DHPP, intervalo_inicial_semanas: null },
        fechaAplicacion: "2026-01-05",
        aplicaciones: [],
      }),
    ).toBeNull();
  });
});
