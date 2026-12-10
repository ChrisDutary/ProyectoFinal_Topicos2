/**
 * Validación del formulario de mascotas (crear y editar).
 * Módulo PURO (sin server-only) para poder probarlo con Vitest.
 */
import { z } from "zod";
import { hoyISO } from "@/lib/dominio/fechas";
import { esAvatarValido } from "@/lib/marca/avatares";
import type { FechaISO } from "@/types/dominio";
import { aNumeroOpcional, fechaISO, leerCampos, restarAnios, textoOpcional } from "./comun";

/** Edad máxima aceptada para una mascota. */
export const EDAD_MAXIMA_ANIOS = 30;

/** `name` de los inputs del formulario de mascota (además de `foto` y `quitar_foto`). */
export const CAMPOS_MASCOTA = ["nombre", "especie", "raza", "fecha_nacimiento", "peso_kg", "avatar"] as const;

/**
 * Crea el esquema de mascota. `hoy` se puede inyectar (tests); por defecto
 * se usa la fecha de hoy en America/Panama.
 */
export function crearEsquemaMascota(hoy: FechaISO = hoyISO()) {
  const minimo = restarAnios(hoy, EDAD_MAXIMA_ANIOS);
  return z.object({
    nombre: z
      .string({ error: "El nombre es obligatorio." })
      .trim()
      .min(1, { error: "El nombre es obligatorio." })
      .max(60, { error: "El nombre admite como máximo 60 caracteres." }),
    especie: z.enum(["perro", "gato"], { error: "Selecciona una especie: perro o gato." }),
    raza: textoOpcional(60, "La raza"),
    fecha_nacimiento: fechaISO("La fecha de nacimiento")
      .refine((f) => f <= hoy, { error: "La fecha de nacimiento no puede ser futura." })
      .refine((f) => f >= minimo, {
        error: `La fecha de nacimiento no puede ser de hace más de ${EDAD_MAXIMA_ANIOS} años.`,
      }),
    peso_kg: z.preprocess(
      aNumeroOpcional,
      z
        .number({ error: "El peso debe ser un número (p. ej. 4,5)." })
        .gt(0, { error: "El peso debe ser mayor que 0." })
        .lt(200, { error: "El peso debe ser menor que 200 kg." })
        .nullable(),
    ),
    /** Avatar ilustrado (opcional). Vacío → null; si viene, debe ser de la misma especie. */
    avatar: textoOpcional(50, "El avatar"),
  }).superRefine((m, ctx) => {
    if (m.avatar && !esAvatarValido(m.avatar, m.especie)) {
      ctx.addIssue({ code: "custom", path: ["avatar"], message: "Elige un avatar de la lista para esta especie." });
    }
  });
}

export type DatosMascota = z.output<ReturnType<typeof crearEsquemaMascota>>;

/** Extrae del FormData solo los campos de la mascota. */
export function leerFormMascota(formData: FormData) {
  return leerCampos(formData, CAMPOS_MASCOTA);
}

/** true si el checkbox `quitar_foto` viene marcado. */
export function quiereQuitarFoto(formData: FormData): boolean {
  const v = formData.get("quitar_foto");
  return v === "on" || v === "true" || v === "1";
}
