import { describe, expect, it } from "vitest";
import { datosExtraMascota, etiquetaEsterilizado, textoEsterilizado } from "./datosExtra";

const vacia = { sexo: null, esterilizado: null, color: null, microchip: null };

describe("datos extra de la mascota", () => {
  it("omite los datos no informados", () => {
    expect(datosExtraMascota(vacia)).toEqual([]);
  });

  it("arma los pares en orden y concuerda la etiqueta con el sexo", () => {
    expect(
      datosExtraMascota({ sexo: "hembra", esterilizado: false, color: "Negro", microchip: "ABC-123" }),
    ).toEqual([
      ["Sexo", "Hembra"],
      ["Esterilizada", "No"],
      ["Color / pelaje", "Negro"],
      ["Microchip", "ABC-123"],
    ]);
    expect(datosExtraMascota({ ...vacia, esterilizado: true })).toEqual([["Esterilizado/a", "Sí"]]);
  });

  it("textos de esterilizado", () => {
    expect(textoEsterilizado(null)).toBeNull();
    expect(textoEsterilizado(true)).toBe("Sí");
    expect(etiquetaEsterilizado("macho")).toBe("Esterilizado");
  });
});
