import { describe, expect, it } from "vitest";
import { MAX_BYTES_FOTO, detectarTipoImagen, validarFoto } from "./foto";

function archivo(bytes: number, tipo: string, nombre = "foto") {
  return new File([new Uint8Array(bytes)], nombre, { type: tipo });
}

describe("validarFoto", () => {
  it("sin foto (null, vacío o tamaño 0) es válido y devuelve null", () => {
    expect(validarFoto(null)).toEqual({ ok: true, archivo: null });
    expect(validarFoto(undefined)).toEqual({ ok: true, archivo: null });
    expect(validarFoto("")).toEqual({ ok: true, archivo: null });
    expect(validarFoto(archivo(0, "application/octet-stream"))).toEqual({ ok: true, archivo: null });
  });

  it("acepta jpeg, png y webp hasta 2 MB", () => {
    for (const tipo of ["image/jpeg", "image/png", "image/webp"]) {
      const r = validarFoto(archivo(1024, tipo));
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.archivo).toBeInstanceOf(File);
    }
    expect(validarFoto(archivo(MAX_BYTES_FOTO, "image/png")).ok).toBe(true);
  });

  it("rechaza tipos no permitidos", () => {
    const r = validarFoto(archivo(100, "image/gif"));
    expect(r).toEqual({ ok: false, error: "La foto debe ser JPG, PNG o WEBP." });
  });

  it("rechaza archivos de más de 2 MB", () => {
    const r = validarFoto(archivo(MAX_BYTES_FOTO + 1, "image/jpeg"));
    expect(r).toEqual({ ok: false, error: "La foto no puede pesar más de 2 MB." });
  });

  it("rechaza valores que no son archivos", () => {
    expect(validarFoto("texto").ok).toBe(false);
  });
});

describe("detectarTipoImagen", () => {
  it("reconoce firmas de jpeg, png y webp", () => {
    expect(detectarTipoImagen(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(
      detectarTipoImagen(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    ).toBe("image/png");
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
    expect(detectarTipoImagen(webp)).toBe("image/webp");
  });

  it("devuelve null para otros contenidos", () => {
    expect(detectarTipoImagen(new Uint8Array([0x47, 0x49, 0x46, 0x38]))).toBeNull();
    expect(detectarTipoImagen(new Uint8Array([]))).toBeNull();
  });
});
