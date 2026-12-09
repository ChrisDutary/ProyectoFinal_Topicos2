/**
 * Validación del formulario de vacuna aplicada (registrar y editar).
 * Módulo PURO (sin server-only) para poder probarlo con Vitest.
 * Reglas que requieren datos (mascota del usuario, especie, fecha de
 * nacimiento) se validan en el servicio `src/servicios/vacunas.ts`.
 */
import { z } from "zod";
import { hoyISO } from "@/lib/dominio/fechas";
import type { FechaISO } from "@/types/dominio";
import { aNumeroOpcional, fechaISO, leerCampos, textoOpcional } from "./comun";

/** Costo máximo que admite numeric(10, 2). */
export const COSTO_MAXIMO = 99_999_999.99;

/** `name` de los inputs del formulario de vacuna aplicada. */
export const CAMPOS_VACUNA = [
  "mascota_id",
  "vacuna_id",
  "fecha_aplicacion",
  "veterinario",
  "lote",
  "costo",
  "observaciones",
] as const;

export function crearEsquemaVacuna(hoy: FechaISO = hoyISO()) {
  return z.object({
    mascota_id: z.uuid({ error: "Selecciona una mascota válida." }),
    vacuna_id: z.uuid({ error: "Selecciona una vacuna del catálogo." }),
    fecha_aplicacion: fechaISO("La fecha de aplicación").refine((f) => f <= hoy, {
      error: "La fecha de aplicación no puede ser futura.",
    }),
    veterinario: textoOpcional(100, "El veterinario o clínica"),
    lote: textoOpcional(50, "El lote"),
    costo: z.preprocess(
      aNumeroOpcional,
      z
        .number({ error: "El costo debe ser un número (p. ej. 25,50)." })
        .min(0, { error: "El costo no puede ser negativo." })
        .max(COSTO_MAXIMO, { error: "El costo es demasiado alto." })
        .nullable(),
    ),
    observaciones: textoOpcional(500, "Las observaciones"),
  });
}

export type DatosVacuna = z.output<ReturnType<typeof crearEsquemaVacuna>>;

export function leerFormVacuna(formData: FormData) {
  return leerCampos(formData, CAMPOS_VACUNA);
}
