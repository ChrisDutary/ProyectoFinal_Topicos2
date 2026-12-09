/**
 * Validación de la foto (opcional) de una mascota. Módulo PURO.
 * Coincide con el bucket `fotos-mascotas` (2 MB; jpeg/png/webp).
 */
import { z } from "zod";

export const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"] as const;
export type TipoFoto = (typeof TIPOS_FOTO)[number];
export const MAX_BYTES_FOTO = 2 * 1024 * 1024;

export const EXTENSION_POR_TIPO: Record<TipoFoto, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Valor de `accept` sugerido para el <input type="file">. */
export const ACCEPT_FOTO = TIPOS_FOTO.join(",");

/** Sin archivo, string vacío o archivo de tamaño 0 (input sin seleccionar) → null. */
function sinFotoANull(valor: unknown): unknown {
  if (valor === null || valor === undefined || valor === "") return null;
  if (valor instanceof File && valor.size === 0) return null;
  return valor;
}

export const esquemaFoto = z.preprocess(
  sinFotoANull,
  z
    .file({ error: "El archivo de foto no es válido." })
    .mime([...TIPOS_FOTO], { error: "La foto debe ser JPG, PNG o WEBP." })
    .max(MAX_BYTES_FOTO, { error: "La foto no puede pesar más de 2 MB." })
    .nullable(),
);

export type ResultadoFoto = { ok: true; archivo: File | null } | { ok: false; error: string };

/** Valida el valor de `formData.get("foto")`. */
export function validarFoto(valor: unknown): ResultadoFoto {
  const r = esquemaFoto.safeParse(valor);
  if (r.success) return { ok: true, archivo: r.data };
  return { ok: false, error: r.error.issues[0]?.message ?? "La foto no es válida." };
}

/**
 * Detecta el tipo real de la imagen por su firma ("magic bytes"), para no
 * confiar solo en el MIME que declara el navegador. null si no coincide.
 */
export function detectarTipoImagen(bytes: Uint8Array): TipoFoto | null {
  const b = bytes;
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (
    b.length >= 8 &&
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
    b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    b.length >= 12 &&
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && // RIFF
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 // WEBP
  ) {
    return "image/webp";
  }
  return null;
}
