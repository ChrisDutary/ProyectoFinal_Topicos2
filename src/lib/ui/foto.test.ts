import { describe, expect, it } from "vitest";
import { errorFotoCliente, extensionDe, megabytesLegibles } from "./foto";

const MB = 1024 * 1024;

describe("errorFotoCliente", () => {
  it("acepta JPG, PNG y WEBP de hasta 2 MB", () => {
    expect(errorFotoCliente({ name: "a.jpg", type: "image/jpeg", size: 500_000 })).toBeNull();
    expect(errorFotoCliente({ name: "a.png", type: "image/png", size: 2 * MB })).toBeNull();
    expect(errorFotoCliente({ name: "a.webp", type: "image/webp", size: 1 })).toBeNull();
  });

  it("rechaza formatos no permitidos indicando la extensión", () => {
    expect(errorFotoCliente({ name: "gato.GIF", type: "image/gif", size: 100 })).toBe(
      "Formato no permitido (.gif). Usa JPG, PNG o WEBP.",
    );
    expect(errorFotoCliente({ name: "sinextension", type: "", size: 100 })).toBe(
      "Formato no permitido. Usa JPG, PNG o WEBP.",
    );
  });

  it("rechaza fotos de más de 2 MB indicando el peso", () => {
    expect(errorFotoCliente({ name: "a.jpg", type: "image/jpeg", size: 3.4 * MB })).toBe(
      "La foto pesa 3,4 MB. El máximo es 2 MB.",
    );
  });

  it("revisa el formato antes que el peso", () => {
    expect(errorFotoCliente({ name: "a.bmp", type: "image/bmp", size: 10 * MB })).toMatch(/Formato/);
  });
});

describe("megabytesLegibles / extensionDe", () => {
  it("redondea hacia arriba para no mostrar 2,0 MB en un archivo apenas mayor al límite", () => {
    expect(megabytesLegibles(2 * MB + 1)).toBe("2,1");
    expect(megabytesLegibles(5 * MB)).toBe("5,0");
  });
  it("obtiene la extensión en minúsculas", () => {
    expect(extensionDe("Foto.Final.PNG")).toBe(".png");
    expect(extensionDe(".oculto")).toBe("");
    expect(extensionDe("archivo.")).toBe("");
  });
});
