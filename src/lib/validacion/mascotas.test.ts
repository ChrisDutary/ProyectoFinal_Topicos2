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
      sexo: null,
      esterilizado: null,
      color: null,
      microchip: null,
      alergias: null,
      notas: null,
      principal: false,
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

describe("datos extra opcionales de la mascota", () => {
  it("acepta todos los datos extra y los normaliza", () => {
    const r = esquema.parse({
      ...valida,
      sexo: "hembra",
      esterilizado: "si",
      color: "  Atigrado  ",
      microchip: "985-1120 00A",
      alergias: "Pollo",
      notas: "Le asustan los truenos.",
      principal: "on",
    });
    expect(r).toMatchObject({
      sexo: "hembra",
      esterilizado: true,
      color: "Atigrado",
      microchip: "985-1120 00A",
      alergias: "Pollo",
      notas: "Le asustan los truenos.",
      principal: true,
    });
  });

  it("esterilizado: Sí / No / No sé → true / false / null", () => {
    expect(esquema.parse({ ...valida, esterilizado: "si" }).esterilizado).toBe(true);
    expect(esquema.parse({ ...valida, esterilizado: "no" }).esterilizado).toBe(false);
    expect(esquema.parse({ ...valida, esterilizado: "" }).esterilizado).toBeNull();
    expect(esquema.parse({ ...valida, esterilizado: null }).esterilizado).toBeNull();
    expect(errores({ ...valida, esterilizado: "tal vez" }).esterilizado).toBeDefined();
  });

  it("sexo vacío → null y rechaza valores desconocidos", () => {
    expect(esquema.parse({ ...valida, sexo: "" }).sexo).toBeNull();
    expect(esquema.parse({ ...valida, sexo: "macho" }).sexo).toBe("macho");
    expect(errores({ ...valida, sexo: "otro" }).sexo).toBeDefined();
  });

  it("principal: solo un checkbox marcado es true", () => {
    expect(esquema.parse({ ...valida, principal: "on" }).principal).toBe(true);
    expect(esquema.parse({ ...valida, principal: null }).principal).toBe(false);
    expect(esquema.parse({ ...valida, principal: "off" }).principal).toBe(false);
  });

  it("respeta los límites de largo del SQL", () => {
    expect(esquema.safeParse({ ...valida, color: "c".repeat(40) }).success).toBe(true);
    expect(errores({ ...valida, color: "c".repeat(41) }).color).toBeDefined();
    expect(esquema.safeParse({ ...valida, microchip: "1".repeat(30) }).success).toBe(true);
    expect(errores({ ...valida, microchip: "1".repeat(31) }).microchip).toBeDefined();
    expect(esquema.safeParse({ ...valida, alergias: "a".repeat(300) }).success).toBe(true);
    expect(errores({ ...valida, alergias: "a".repeat(301) }).alergias).toBeDefined();
    expect(esquema.safeParse({ ...valida, notas: "n".repeat(500) }).success).toBe(true);
    expect(errores({ ...valida, notas: "n".repeat(501) }).notas).toBeDefined();
  });

  it("rechaza microchips con caracteres no permitidos", () => {
    expect(errores({ ...valida, microchip: "123#456" }).microchip?.[0]).toMatch(/letras, números/);
    expect(errores({ ...valida, microchip: "<script>" }).microchip).toBeDefined();
    expect(esquema.parse({ ...valida, microchip: "   " }).microchip).toBeNull();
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
    expect(campos.principal).toBeNull();
    expect(campos.sexo).toBeNull();
  });
});
