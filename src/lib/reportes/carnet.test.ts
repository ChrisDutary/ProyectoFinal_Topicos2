import { describe, expect, it } from "vitest";
import { crearDatos, HOY } from "./__fixtures__";
import { construirCarnet } from "./carnet";

describe("construirCarnet", () => {
  it("devuelve null si la mascota no está en los datos del usuario", () => {
    expect(construirCarnet(crearDatos(), "otra", HOY)).toBeNull();
  });

  it("arma historial, próximas dosis, cumplimiento y faltantes de una mascota", () => {
    const c = construirCarnet(crearDatos(), "m1", HOY)!;
    expect(c.mascota.nombre).toBe("Firulais");
    expect(c.especieEtiqueta).toBe("Perro");
    expect(c.emitido).toBe(HOY);
    expect(c.historial).toHaveLength(6);
    expect(c.historial.every((f) => f.mascota_id === "m1")).toBe(true);
    expect(c.proximasDosis.map((p) => [p.id, p.estado])).toEqual([
      ["a2", "vencida"],
      ["a5", "proxima"],
      ["a6", "al_dia"],
    ]);
    expect(c.porcentajeCumplimiento).toBe(50);
    expect(c.faltantes.map((i) => i.vacuna.id)).toEqual(["v-rabia"]);
    expect(c.pendientesPorEdad).toEqual([]);
    expect(c.gastoTotal).toBe(100.5);
  });

  it("mascota sin vacunas: historial vacío y pendientes por edad", () => {
    const c = construirCarnet(crearDatos(), "m2", HOY)!;
    expect(c.especieEtiqueta).toBe("Gato");
    expect(c.historial).toEqual([]);
    expect(c.proximasDosis).toEqual([]);
    expect(c.porcentajeCumplimiento).toBe(100);
    expect(c.pendientesPorEdad.map((i) => i.vacuna.id)).toEqual(["v-triple"]);
    expect(c.gastoTotal).toBe(0);
  });
});
