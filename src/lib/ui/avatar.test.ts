import { describe, expect, it } from "vitest";
import { avatarParaEspecie, especieValida } from "./avatar";

describe("avatarParaEspecie", () => {
  it("conserva el avatar si es de la especie", () => {
    expect(avatarParaEspecie("perro-husky", "perro")).toBe("perro-husky");
    expect(avatarParaEspecie("gato-siames", "gato")).toBe("gato-siames");
  });
  it("usa el de por defecto si es de otra especie (al cambiar la especie)", () => {
    expect(avatarParaEspecie("perro-husky", "gato")).toBe("gato-comun");
    expect(avatarParaEspecie("gato-persa", "perro")).toBe("perro-mestizo");
  });
  it("usa el de por defecto si está vacío o no existe", () => {
    expect(avatarParaEspecie(null, "perro")).toBe("perro-mestizo");
    expect(avatarParaEspecie("", "gato")).toBe("gato-comun");
    expect(avatarParaEspecie("dragon", "perro")).toBe("perro-mestizo");
  });
});

describe("especieValida", () => {
  it("solo acepta perro o gato", () => {
    expect(especieValida("gato")).toBe("gato");
    expect(especieValida("perro")).toBe("perro");
    expect(especieValida(undefined)).toBe("perro");
    expect(especieValida("loro")).toBe("perro");
  });
});
