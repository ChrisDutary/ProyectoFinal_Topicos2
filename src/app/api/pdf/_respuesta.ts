import "server-only";
import { requireUserId } from "@/lib/auth";
import { encabezadosPdf } from "@/lib/reportes/formato";

/** Respuesta HTTP con el PDF descargable. */
export function respuestaPdf(pdf: Buffer, nombreArchivo: string): Response {
  return new Response(new Uint8Array(pdf), { headers: encabezadosPdf(nombreArchivo) });
}

export function respuestaError(estado: 401 | 404 | 500, mensaje: string): Response {
  return new Response(mensaje, {
    status: estado,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/** userId de la sesión o null (sin lanzar), para responder 401 en vez de 500. */
export async function usuarioActual(): Promise<string | null> {
  try {
    return await requireUserId();
  } catch {
    return null;
  }
}
