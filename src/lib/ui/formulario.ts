/**
 * Ayudas para conservar lo escrito en un formulario tras un error de
 * validación (React 19 reinicia los formularios no controlados). Módulo PURO.
 */

/** Copia los campos de texto del FormData (los archivos se omiten). */
export function valoresFormulario(formData: FormData): Record<string, string> {
  const valores: Record<string, string> = {};
  for (const [clave, valor] of formData.entries()) {
    if (typeof valor === "string") valores[clave] = valor;
  }
  return valores;
}

/** true si el campo de archivo trae un archivo seleccionado (no vacío). */
export function traeArchivo(formData: FormData, campo: string): boolean {
  const v = formData.get(campo);
  return typeof v === "object" && v !== null && v.size > 0;
}

/** Primer valor disponible: lo enviado (si hubo intento) o el valor original. */
export function valorInicial(
  enviados: Record<string, string> | undefined,
  campo: string,
  original: string | number | null | undefined,
): string {
  if (enviados && campo in enviados) return enviados[campo];
  return original == null ? "" : String(original);
}
