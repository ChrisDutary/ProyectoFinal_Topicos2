import "server-only";
import { revalidatePath } from "next/cache";
import { ErrorNegocio } from "@/servicios/errores";
import type { EstadoFormulario } from "./tipos";

export const MENSAJE_ERROR_GENERICO =
  "Ocurrió un error inesperado. Inténtalo de nuevo en unos minutos.";
export const MENSAJE_SESION = "Tu sesión expiró. Vuelve a iniciar sesión.";
export const MENSAJE_REVISA = "Revisa los campos marcados.";

/**
 * Convierte cualquier error en un estado seguro para el usuario:
 * - ErrorNegocio → su mensaje (y error en el campo si lo indica).
 * - Sesión inexistente → mensaje de sesión.
 * - Resto → se registra en el servidor y se devuelve un mensaje genérico
 *   (nunca se filtran detalles de la BD al navegador).
 */
export function estadoDesdeError(contexto: string, error: unknown): EstadoFormulario {
  if (error instanceof ErrorNegocio) {
    return {
      ok: false,
      mensaje: error.campo ? MENSAJE_REVISA : error.message,
      errores: error.campo ? { [error.campo]: [error.message] } : undefined,
    };
  }
  if (error instanceof Error && error.message === "No autenticado") {
    return { ok: false, mensaje: MENSAJE_SESION };
  }
  console.error(`[acciones/${contexto}]`, error);
  return { ok: false, mensaje: MENSAJE_ERROR_GENERICO };
}

/**
 * Revalida las rutas que muestran mascotas o vacunas.
 * `/mascotas` como layout cubre `/mascotas`, `/mascotas/[id]` y sus subpáginas.
 */
export function revalidarRutasApp(): void {
  revalidatePath("/inicio");
  revalidatePath("/reportes/panel");
  revalidatePath("/mascotas", "layout");
  revalidatePath("/calendario");
  revalidatePath("/reportes");
}
