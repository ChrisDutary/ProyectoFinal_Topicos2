import { describe, expect, it } from "vitest";
import { traeArchivo, valorInicial, valoresFormulario } from "./formulario";

describe("valoresFormulario / traeArchivo", () => {
  it("copia solo strings y detecta archivos", () => {
    const fd = new FormData();
    fd.set("nombre", "Firulais");
    fd.set("peso_kg", "4,5");
    fd.set("foto", new File(["abc"], "f.png", { type: "image/png" }));
    fd.set("vacia", new File([], ""));
    expect(valoresFormulario(fd)).toEqual({ nombre: "Firulais", peso_kg: "4,5" });
    expect(traeArchivo(fd, "foto")).toBe(true);
    expect(traeArchivo(fd, "vacia")).toBe(false);
    expect(traeArchivo(fd, "nombre")).toBe(false);
    expect(traeArchivo(fd, "no-existe")).toBe(false);
  });
});

describe("valorInicial", () => {
  it("prefiere lo enviado, luego el original", () => {
    expect(valorInicial({ nombre: "" }, "nombre", "Luna")).toBe("");
    expect(valorInicial({}, "nombre", "Luna")).toBe("Luna");
    expect(valorInicial(undefined, "peso_kg", 4.5)).toBe("4.5");
    expect(valorInicial(undefined, "raza", null)).toBe("");
  });
});
