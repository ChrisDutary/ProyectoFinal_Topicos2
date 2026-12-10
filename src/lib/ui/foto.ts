/**
 * Validación INMEDIATA de la foto en el navegador (al elegir el archivo).
 * Módulo PURO: usa las mismas reglas que el servidor (`src/lib/validacion/foto.ts`),
 * que sigue validando igual (además revisa la firma real de la imagen).
 */
import { MAX_BYTES_FOTO, TIPOS_FOTO } from "@/lib/validacion/foto";

/** Lo mínimo que se necesita de un `File` (facilita las pruebas). */
export type ArchivoElegido = { name: string; type: string; size: number };

/** Bytes → megabytes con 1 decimal y coma, redondeando hacia arriba ("3,4"). */
export function megabytesLegibles(bytes: number): string {
  const mb = Math.ceil((bytes / (1024 * 1024)) * 10) / 10;
  return mb.toFixed(1).replace(".", ",");
}

/** Extensión del nombre en minúsculas, con punto (".gif"), o "" si no tiene. */
export function extensionDe(nombre: string): string {
  const i = nombre.lastIndexOf(".");
  return i > 0 && i < nombre.length - 1 ? nombre.slice(i).toLowerCase() : "";
}

/** Megabytes máximos (2). */
export const MAX_MB_FOTO = MAX_BYTES_FOTO / (1024 * 1024);

/**
 * Devuelve el mensaje de error para mostrar al instante, o null si la foto
 * cumple (JPG/PNG/WEBP y ≤ 2 MB). Primero revisa el formato y luego el peso.
 */
export function errorFotoCliente(archivo: ArchivoElegido): string | null {
  if (!(TIPOS_FOTO as readonly string[]).includes(archivo.type)) {
    const ext = extensionDe(archivo.name);
    return `Formato no permitido${ext ? ` (${ext})` : ""}. Usa JPG, PNG o WEBP.`;
  }
  if (archivo.size > MAX_BYTES_FOTO) {
    return `La foto pesa ${megabytesLegibles(archivo.size)} MB. El máximo es ${MAX_MB_FOTO} MB.`;
  }
  return null;
}
