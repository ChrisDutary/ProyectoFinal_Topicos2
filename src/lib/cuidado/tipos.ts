/**
 * Tipos de la sección "Cuidado" (guías de aseo, salud y rutina para perros y gatos).
 * Todo es contenido estático y puro: no depende de la BD ni del usuario.
 */
import type { Especie } from "@/types/dominio";

export type { Especie };

/** Pestañas del control segmentado. */
export type PestanaCuidado = "aseo" | "salud" | "rutina";

/** Ilustraciones disponibles (se dibujan en `src/components/cuidado/ilustraciones.tsx`). */
export const ILUSTRACIONES = [
  "utensilios",
  "esenciales",
  "checklist",
  "bano",
  "unas",
  "oidos",
  "dental",
  "pelo",
  "ojos",
  "arenero",
  "bolaPelo",
  "revision",
  "parasitos",
  "peso",
  "alerta",
  "rutina",
  "paseo",
  "juego",
  "comida",
  "descanso",
  "rascador",
] as const;
export type IlustracionId = (typeof ILUSTRACIONES)[number];

/** Colores pastel de las tarjetas de la grilla. */
export type ColorTarjeta = "lila" | "indigo" | "rosa" | "menta" | "durazno" | "cielo" | "limon" | "ambar";

/** Colores intensos de la tarjeta destacada (texto blanco encima). */
export type ColorDestacado = "ciruela" | "petroleo" | "teja";

type GuiaBase = {
  /** Id único y estable (se usa para favoritos en localStorage). */
  id: string;
  titulo: string;
  /** Frase corta que acompaña al título en el modal. */
  resumen: string;
  pestana: PestanaCuidado;
  especies: readonly Especie[];
  ilustracion: IlustracionId;
  color: ColorTarjeta;
};

/** Guía de lectura: frecuencia, materiales, pasos y consejos. */
export type GuiaCuidado = GuiaBase & {
  tipo: "guia";
  frecuencia: string;
  materiales: readonly string[];
  pasos: readonly string[];
  consejos: readonly string[];
};

/** Lista de verificación semanal interactiva (sus tareas viven en `checklist.ts`). */
export type GuiaChecklist = GuiaBase & {
  tipo: "checklist";
};

export type ElementoCuidado = GuiaCuidado | GuiaChecklist;

/** Tarjeta grande de cada pestaña: abre una guía completa. */
export type Destacado = {
  pestana: PestanaCuidado;
  especie: Especie;
  titulo: string;
  color: ColorDestacado;
  ilustracion: IlustracionId;
  /** Guía que se abre al pulsar "Ver". */
  guiaId: string;
};

/** Tarea de la lista de verificación semanal. */
export type TareaChecklist = {
  id: string;
  texto: string;
  /** Ayuda breve bajo el texto. */
  detalle: string;
};
