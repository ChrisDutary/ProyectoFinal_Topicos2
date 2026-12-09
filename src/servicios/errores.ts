/**
 * Errores de la capa de servicios.
 *
 * - `ErrorNegocio`: regla incumplida; su `message` es SEGURO para mostrarse
 *   al usuario (en español). `campo` permite asociarlo a un input.
 * - Cualquier otro error (BD, red, Storage) es interno: las Server Actions
 *   lo registran en el servidor y muestran un mensaje genérico.
 */
export class ErrorNegocio extends Error {
  readonly campo?: string;

  constructor(mensaje: string, campo?: string) {
    super(mensaje);
    this.name = "ErrorNegocio";
    this.campo = campo;
  }
}

/** Recurso inexistente o que no pertenece al usuario (no se distingue a propósito). */
export class ErrorNoEncontrado extends ErrorNegocio {
  constructor(mensaje = "No se encontró el registro solicitado.") {
    super(mensaje);
    this.name = "ErrorNoEncontrado";
  }
}

/** Envuelve un error de Supabase en un Error interno con contexto (solo para logs). */
export function errorInterno(contexto: string, error: { message: string; code?: string }): Error {
  return new Error(`[${contexto}] ${error.code ?? ""} ${error.message}`.trim());
}
