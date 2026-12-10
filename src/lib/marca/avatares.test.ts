import { describe, expect, it } from "vitest";
import { AVATARES, AVATAR_POR_DEFECTO, avatarDe, avataresDe, esAvatarValido } from "./avatares";

describe("catálogo de avatares", () => {
  it("tiene ids únicos con el formato que exige la base de datos", () => {
    const ids = AVATARES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of AVATARES) {
      expect(a.id).toMatch(/^(perro|gato)-[a-z0-9-]{2,40}$/);
      expect(a.id.startsWith(`${a.especie}-`)).toBe(true);
    }
  });

  it("filtra por especie", () => {
    expect(avataresDe("perro").every((a) => a.especie === "perro")).toBe(true);
    expect(avataresDe("gato").every((a) => a.especie === "gato")).toBe(true);
    expect(avataresDe("perro").length + avataresDe("gato").length).toBe(AVATARES.length);
  });

  it("valida que el avatar exista y sea de la misma especie", () => {
    expect(esAvatarValido("perro-beagle", "perro")).toBe(true);
    expect(esAvatarValido("perro-beagle", "gato")).toBe(false);
    expect(esAvatarValido("perro-inventado", "perro")).toBe(false);
  });

  it("usa el avatar por defecto si no hay o no es válido", () => {
    expect(avatarDe({ avatar: null, especie: "gato" }).id).toBe(AVATAR_POR_DEFECTO.gato);
    expect(avatarDe({ avatar: "gato-siames", especie: "perro" }).id).toBe(AVATAR_POR_DEFECTO.perro);
    expect(avatarDe({ avatar: "gato-siames", especie: "gato" }).id).toBe("gato-siames");
  });
});
