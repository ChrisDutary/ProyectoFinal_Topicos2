import { describe, expect, it } from "vitest";
import { crearDatos, HOY, NONO } from "./__fixtures__";
import { cumplimientoPorMascota, filasHistorial, mascotasOrdenadas, veterinariasDe } from "./informes";

const datos = crearDatos();
const firulais = datos.aplicaciones.filter((ap) => ap.mascota_id === "m1");

describe("mascotasOrdenadas", () => {
  it("ordena por nombre y filtra por id", () => {
    expect(mascotasOrdenadas(datos).map((m) => m.nombre)).toEqual(["Firulais", "Luna", "Ñoño"]);
    expect(mascotasOrdenadas(datos, NONO.id).map((m) => m.nombre)).toEqual(["Ñoño"]);
  });
});

describe("filasHistorial", () => {
  it("ordena por fecha de aplicación descendente", () => {
    expect(filasHistorial(firulais, firulais, HOY).map((f) => f.id)).toEqual(["a6", "a2", "a5", "a4", "a3", "a1"]);
  });

  it("solo la última dosis tiene estado; las anteriores quedan como reemplazadas", () => {
    const porId = Object.fromEntries(filasHistorial(firulais, firulais, HOY).map((f) => [f.id, f]));
    expect(porId.a2.estado).toBe("vencida");
    expect(porId.a2.diasRestantes).toBe(-156);
    expect(porId.a5.estado).toBe("proxima");
    expect(porId.a6.estado).toBe("al_dia");
    expect(porId.a1.estado).toBeNull();
    expect(porId.a1.diasRestantes).toBeNull();
  });

  it("un subconjunto (p. ej. por fechas) no convierte una dosis vieja en la vigente", () => {
    const de2024 = firulais.filter((ap) => ap.fecha_aplicacion < "2025-01-01");
    const a1 = filasHistorial(de2024, firulais, HOY).find((f) => f.id === "a1");
    expect(a1?.estado).toBeNull();
  });

  it("desempata por nombre de vacuna en la misma fecha", () => {
    const mismaFecha = [
      { ...firulais[0], id: "x1", vacuna_id: "v1", vacuna_nombre: "B", fecha_aplicacion: "2026-01-01" },
      { ...firulais[0], id: "x2", vacuna_id: "v2", vacuna_nombre: "A", fecha_aplicacion: "2026-01-01" },
    ];
    expect(filasHistorial(mismaFecha, mismaFecha, HOY).map((f) => f.vacuna_nombre)).toEqual(["A", "B"]);
  });
});

describe("cumplimientoPorMascota", () => {
  it("calcula porcentaje, cumplidas, aplicables y faltantes", () => {
    expect(
      cumplimientoPorMascota(datos, HOY).map((m) => [m.mascota.nombre, m.porcentaje, m.cumplidas, m.aplicables, m.faltantes]),
    ).toEqual([
      ["Firulais", 50, 1, 2, 1],
      ["Luna", 100, 1, 1, 0],
      ["Ñoño", 100, 0, 0, 0],
    ]);
  });

  it("filtra por mascota", () => {
    expect(cumplimientoPorMascota(datos, HOY, NONO.id)).toHaveLength(1);
  });
});

describe("veterinariasDe", () => {
  it("cuenta por veterinaria con sus mascotas y 'Sin especificar'", () => {
    expect(veterinariasDe(datos.aplicaciones).map((f) => [f.etiqueta, f.total, f.mascotas])).toEqual([
      ["Clínica Sol", 3, ["Firulais", "Luna"]],
      ["VetPlus", 3, ["Firulais"]],
      ["Sin especificar", 2, ["Firulais", "Luna"]],
    ]);
  });

  it("sin aplicaciones devuelve lista vacía", () => {
    expect(veterinariasDe([])).toEqual([]);
  });
});
