import "server-only";
import { requireUserId } from "@/lib/auth";
import { BUCKET_FOTOS, getSupabase } from "@/lib/supabase/servidor";
import { EXTENSION_POR_TIPO, detectarTipoImagen, validarFoto } from "@/lib/validacion/foto";
import { ErrorNegocio, errorInterno } from "./errores";

/** Duración de las URLs firmadas (segundos). */
const SEGUNDOS_URL_FIRMADA = 60 * 60;

/** true si la ruta está dentro de la carpeta del usuario (`${userId}/...`). */
function esRutaDelUsuario(path: string, userId: string): boolean {
  return path.startsWith(`${userId}/`) && !path.includes("..");
}

/**
 * Sube la foto de una mascota al bucket privado y devuelve su ruta
 * `${userId}/${mascotaId}-${Date.now()}.${ext}`. Revalida tamaño/tipo y
 * comprueba la firma real del archivo (no confía en el MIME del navegador).
 * No modifica la tabla: eso lo hace el servicio de mascotas.
 */
export async function subirFoto(mascotaId: string, archivo: File): Promise<string> {
  const userId = await requireUserId();

  const validacion = validarFoto(archivo);
  if (!validacion.ok) throw new ErrorNegocio(validacion.error, "foto");
  if (!validacion.archivo) throw new ErrorNegocio("No se recibió ninguna foto.", "foto");

  const bytes = new Uint8Array(await archivo.arrayBuffer());
  const tipo = detectarTipoImagen(bytes);
  if (!tipo) throw new ErrorNegocio("La foto debe ser una imagen JPG, PNG o WEBP.", "foto");

  const path = `${userId}/${mascotaId}-${Date.now()}.${EXTENSION_POR_TIPO[tipo]}`;
  const { error } = await getSupabase()
    .storage.from(BUCKET_FOTOS)
    .upload(path, bytes, { contentType: tipo, upsert: false });
  if (error) throw errorInterno("fotos.subir", error);
  return path;
}

/**
 * Borra una foto del bucket. Solo borra rutas dentro de la carpeta del
 * usuario. Es "mejor esfuerzo": si falla se registra y no se lanza, para no
 * romper la operación principal (la foto huérfana no es visible para nadie).
 */
export async function borrarFoto(path: string | null | undefined): Promise<void> {
  if (!path) return;
  const userId = await requireUserId();
  if (!esRutaDelUsuario(path, userId)) {
    console.error("[fotos.borrar] ruta fuera de la carpeta del usuario; se ignora");
    return;
  }
  const { error } = await getSupabase().storage.from(BUCKET_FOTOS).remove([path]);
  if (error) console.error("[fotos.borrar]", error.message);
}

/** URL firmada (1 h) para mostrar la foto; null si no hay foto o falla. */
export async function urlFotoFirmada(path: string | null | undefined): Promise<string | null> {
  if (!path) return null;
  const userId = await requireUserId();
  if (!esRutaDelUsuario(path, userId)) return null;
  const { data, error } = await getSupabase()
    .storage.from(BUCKET_FOTOS)
    .createSignedUrl(path, SEGUNDOS_URL_FIRMADA);
  if (error) {
    console.error("[fotos.urlFirmada]", error.message);
    return null;
  }
  return data.signedUrl;
}

/**
 * Varias URLs firmadas en una sola llamada (para listados).
 * Devuelve un mapa path → url (solo las rutas válidas y firmadas).
 */
export async function urlsFotosFirmadas(
  paths: (string | null | undefined)[],
): Promise<Record<string, string>> {
  const userId = await requireUserId();
  const validas = [...new Set(paths.filter((p): p is string => !!p && esRutaDelUsuario(p, userId)))];
  if (validas.length === 0) return {};
  const { data, error } = await getSupabase()
    .storage.from(BUCKET_FOTOS)
    .createSignedUrls(validas, SEGUNDOS_URL_FIRMADA);
  if (error) {
    console.error("[fotos.urlsFirmadas]", error.message);
    return {};
  }
  const mapa: Record<string, string> = {};
  for (const item of data) {
    if (item.path && item.signedUrl && !item.error) mapa[item.path] = item.signedUrl;
  }
  return mapa;
}
