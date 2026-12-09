import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "./comun";
import { crearEsquemaVacuna, leerFormVacuna } from "./vacunas";

const HOY = "2026-06-15";
const esquema = crearEsquemaVacuna(HOY);

const valida = {
  mascota_id: "3f1c2b5e-8a4d-4c1e-9b2a-1d2e3f4a5b6c",
  vacuna_id: "7a8b9c0d-1e2f-4a3b-8c4d-5e6f7a8b9c0d",
  fecha_aplicacion: "2026-05-01",
  veterinario: "",
  lote: "",
  costo: "",
  observaciones: "",
};

function errores(entrada: Record<string, unknown>) {
  const r = esquema.safeParse(entrada);
  expect(r.success).toBe(false);
  return r.success ? {} : erroresPorCampo(r.error);
}

describe("esquema de vacuna aplicada", () => {
  it("acepta datos mínimos y convierte opcionales vacíos a null", () => {
    expect(esquema.parse(valida)).toEqual({
      mascota_id: valida.mascota_id,
      vacuna_id: valida.vacuna_id,
      fecha_aplicacion: "2026-05-01",
      veterinario: null,
      lote: null,
      costo: null,
      observaciones: null,
    });
  });

  it("acepta datos completos, costo con coma y fecha de hoy", () => {
    const r = esquema.parse({
      ...valida,
      fecha_aplicacion: HOY,
      veterinario: " Clínica Patitas ",
      lote: "L-123",
      costo: "25,50",
      observaciones: "Sin reacciones",
    });
    expect(r.costo).toBe(25.5);
    expect(r.veterinario).toBe("Clínica Patitas");
  });

  it("acepta costo 0", () => {
    expect(esquema.parse({ ...valida, costo: "0" }).costo).toBe(0);
  });

  it("rechaza ids que no son uuid o faltan", () => {
    expect(errores({ ...valida, mascota_id: "123" }).mascota_id).toBeDefined();
    expect(errores({ ...valida, vacuna_id: null }).vacuna_id).toBeDefined();
  });

  it("rechaza fecha futura, inválida o vacía", () => {
    expect(errores({ ...valida, fecha_aplicacion: "2026-06-16" }).fecha_aplicacion?.[0]).toMatch(
      /futura/,
    );
    expect(errores({ ...valida, fecha_aplicacion: "2026-13-01" }).fecha_aplicacion).toBeDefined();
    expect(errores({ ...valida, fecha_aplicacion: "" }).fecha_aplicacion).toBeDefined();
  });

  it("rechaza textos demasiado largos", () => {
    expect(errores({ ...valida, veterinario: "v".repeat(101) }).veterinario).toBeDefined();
    expect(errores({ ...valida, lote: "l".repeat(51) }).lote).toBeDefined();
    expect(errores({ ...valida, observaciones: "o".repeat(501) }).observaciones).toBeDefined();
  });

  it("rechaza costo negativo, no numérico o excesivo", () => {
    expect(errores({ ...valida, costo: "-1" }).costo).toBeDefined();
    expect(errores({ ...valida, costo: "diez" }).costo).toBeDefined();
    expect(errores({ ...valida, costo: "100000000" }).costo).toBeDefined();
  });

  it("lee los campos del FormData", () => {
    const fd = new FormData();
    fd.set("mascota_id", valida.mascota_id);
    fd.set("costo", "10");
    const campos = leerFormVacuna(fd);
    expect(campos.mascota_id).toBe(valida.mascota_id);
    expect(campos.costo).toBe("10");
    expect(campos.lote).toBeNull();
  });
});
