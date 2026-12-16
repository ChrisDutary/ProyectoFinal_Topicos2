/**
 * Clases de Tailwind por color de tarjeta (literales completos para que Tailwind las detecte).
 */
import type { ColorDestacado, ColorTarjeta } from "@/lib/cuidado/tipos";

export const FONDO_TARJETA: Record<ColorTarjeta, string> = {
  lila: "bg-violet-100",
  indigo: "bg-indigo-100",
  rosa: "bg-pink-100",
  menta: "bg-emerald-100",
  durazno: "bg-orange-100",
  cielo: "bg-sky-100",
  limon: "bg-lime-100",
  ambar: "bg-amber-100",
};

export const ESTILO_DESTACADO: Record<ColorDestacado, { fondo: string; boton: string; aro: string }> = {
  ciruela: { fondo: "bg-purple-800", boton: "text-purple-800", aro: "bg-purple-600/40" },
  petroleo: { fondo: "bg-teal-700", boton: "text-teal-800", aro: "bg-teal-500/40" },
  teja: { fondo: "bg-orange-700", boton: "text-orange-800", aro: "bg-orange-500/40" },
};
