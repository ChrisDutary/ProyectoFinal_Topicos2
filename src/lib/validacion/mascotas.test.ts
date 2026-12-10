import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "./comun";
import { crearEsquemaMascota, leerFormMascota, quiereQuitarFoto } from "./mascotas";

const HOY = "2026-06-15";
const esquema = crearEsquemaMascota(HOY);

const valida = {
  nombre: "  Firulais  ",
  especie: "perro",
  raza: "",
  fecha_nacimiento: "2024-01-10",
  peso_kg: "",
};

function errores(entrada: Record<string, unknown>) {
  const r = esquema.safeParse(entrada);
  expect(r.success).toBe(false);
  return r.success ? {} : erroresPorCampo(r.error);
}

describe("esquema de mascota", () => {
  it("acepta datos mínimos, recorta y convierte vacíos a null", () => {
    const r = esquema.parse(valida);
    expect(r).toEqual({
      nombre: "Firulais",
      especie: "perro",
      raza: null,
      fecha_nacimiento: "2024-01-10",
      peso_kg: null,
      avatar: null,
    });
  });

  it("acepta un avatar de la misma especie y rechaza uno de otra", () => {
    expect(esquema.parse({ ...valida, avatar: "perro-beagle" }).avatar).toBe("perro-beagle");
    const r = esquema.safeParse({ ...valida, avatar: "gato-siames" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["avatar"]);
    expect(esquema.safeParse({ ...valida, avatar: "perro-inventado" }).success).toBe(false);
  });

  it("acepta peso con coma decimal y raza", () => {
    const r = esquema.parse({ ...valida, especie: "gato", raza: " Siamés ", peso_kg: "4,5" });
    expect(r.peso_kg).toBe(4.5);
    expect(r.raza).toBe("Siamés");
  });

  it("acepta peso con punto decimal y nacimiento hoy", () => {
    const r = esquema.parse({ ...valida, peso_kg: "12.75", fecha_nacimiento: HOY });
    expect(r.peso_kg).toBe(12.75);
  });

  it("acepta exactamente 30 años", () => {
    expect(esquema.safeParse({ ...valida, fecha_nacimiento: "1996-06-15" }).success).toBe(true);
  });

  it("rechaza nombre vacío o demasiado largo", () => {
    expect(errores({ ...valida, nombre: "   " }).nombre).toBeDefined();
    expect(errores({ ...valida, nombre: "a".repeat(61) }).nombre).toBeDefined();
    expect(errores({ ...valida, nombre: null }).nombre).toBeDefined();
  });

  it("rechaza especie desconocida", () => {
    expect(errores({ ...valida, especie: "loro" }).especie).toBeDefined();
  });

  it("rechaza raza de más de 60 caracteres", () => {
    expect(errores({ ...valida, raza: "r".repeat(61) }).raza).toBeDefined();
  });

  it("rechaza fechas futuras, muy antiguas, inválidas o vacías", () => {
    expect(errores({ ...valida, fecha_nacimiento: "2026-06-16" }).fecha_nacimiento?.[0]).toMatch(
      /futura/,
    );
    expect(errores({ ...valida, fecha_nacimiento: "1996-06-14" }).fecha_nacimiento?.[0]).toMatch(
      /30 años/,
    );
    expect(errores({ ...valida, fecha_nacimiento: "2024-02-30" }).fecha_nacimiento).toBeDefined();
    expect(errores({ ...valida, fecha_nacimiento: "10/01/2024" }).fecha_nacimiento).toBeDefined();
    expect(errores({ ...valida, fecha_nacimiento: "" }).fecha_nacimiento?.[0]).toMatch(
      /obligatoria/,
    );
  });

  it("rechaza pesos fuera de rango o no numéricos", () => {
    expect(errores({ ...valida, peso_kg: "0" }).peso_kg).toBeDefined();
    expect(errores({ ...valida, peso_kg: "-3" }).peso_kg).toBeDefined();
    expect(errores({ ...valida, peso_kg: "200" }).peso_kg).toBeDefined();
    expect(errores({ ...valida, peso_kg: "abc" }).peso_kg).toBeDefined();
    expect(errores({ ...valida, peso_kg: "1e3" }).peso_kg).toBeDefined();
  });
});

describe("lectura del FormData de mascota", () => {
  it("lee solo los campos esperados y el checkbox quitar_foto", () => {
    const fd = new FormData();
    fd.set("nombre", "Michi");
    fd.set("especie", "gato");
    fd.set("otro", "x");
    fd.set("quitar_foto", "on");
    const campos = leerFormMascota(fd);
    expect(campos.nombre).toBe("Michi");
    expect(campos.raza).toBeNull();
    expect("otro" in campos).toBe(false);
    expect(quiereQuitarFoto(fd)).toBe(true);
    expect(quiereQuitarFoto(new FormData())).toBe(false);
  });
});
