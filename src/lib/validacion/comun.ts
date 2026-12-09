/**
 * Utilidades compartidas por los esquemas de validación (zod 4).
 * Módulo PURO: no importa nada de servidor para poder probarse con Vitest.
 */
import { z } from "zod";
import type { FechaISO } from "@/types/dominio";

/** Errores por campo, en el formato que consumen los formularios. */
export type ErroresCampo = Record<string, string[]>;

/** Convierte un ZodError en `{ campo: [mensajes] }`. */
export function erroresPorCampo(error: z.ZodError): ErroresCampo {
  const { fieldErrors } = z.flattenError(error);
  const salida: ErroresCampo = {};
  for (const [campo, mensajes] of Object.entries(fieldErrors)) {
    if (Array.isArray(mensajes) && mensajes.length > 0) salida[campo] = mensajes as string[];
  }
  return salida;
}

/** Lee varios campos de un FormData como objeto plano (null si faltan). */
export function leerCampos<K extends string>(
  formData: FormData,
  campos: readonly K[],
): Record<K, FormDataEntryValue | null> {
  const salida = {} as Record<K, FormDataEntryValue | null>;
  for (const campo of campos) salida[campo] = formData.get(campo);
  return salida;
}

/** null/undefined/"   " → null; strings → recortados; otro valor → tal cual. */
export function vacioANull(valor: unknown): unknown {
  if (valor === undefined || valor === null) return null;
  if (typeof valor === "string") {
    const recortado = valor.trim();
    return recortado === "" ? null : recortado;
  }
  return valor;
}

/** Texto opcional con largo máximo; vacío → null. */
export function textoOpcional(max: number, etiqueta: string) {
  return z.preprocess(
    vacioANull,
    z
      .string({ error: `${etiqueta} no es válido.` })
      .max(max, { error: `${etiqueta} admite como máximo ${max} caracteres.` })
      .nullable(),
  );
}

const PATRON_DECIMAL = /^[-+]?\d+([.,]\d+)?$/;

/**
 * Normaliza un número escrito por el usuario: acepta coma decimal ("4,5"),
 * vacío → null. Si no parece un número se devuelve tal cual para que zod
 * lo rechace con un mensaje claro.
 */
export function aNumeroOpcional(valor: unknown): unknown {
  const v = vacioANull(valor);
  if (v === null || typeof v === "number") return v;
  if (typeof v === "string" && PATRON_DECIMAL.test(v)) return Number(v.replace(",", "."));
  return v;
}

/** Fecha ISO obligatoria (AAAA-MM-DD, fecha real del calendario). */
export function fechaISO(etiqueta: string) {
  return z
    .string({ error: `${etiqueta} es obligatoria.` })
    .trim()
    .min(1, { error: `${etiqueta} es obligatoria.` })
    .pipe(z.iso.date({ error: `${etiqueta} no es una fecha válida (AAAA-MM-DD).` }));
}

/** Resta años a una fecha ISO (comparación por string; 29-feb no afecta el orden). */
export function restarAnios(fecha: FechaISO, anios: number): FechaISO {
  const anio = Number(fecha.slice(0, 4)) - anios;
  return `${String(anio).padStart(4, "0")}${fecha.slice(4)}`;
}

/** true si el valor es un UUID (útil para ids que llegan por la URL). */
export function esUuid(valor: unknown): valor is string {
  return z.uuid().safeParse(valor).success;
}
