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

/**
 * Color de cada tema (pestaña). La pestaña activa usa el mismo color que su
 * tarjeta destacada: Aseo = celeste/azul, Salud = petróleo, Rutina = naranja.
 */
export const ESTILO_DESTACADO: Record<
  ColorDestacado,
  { fondo: string; boton: string; aro: string; pestana: string }
> = {
  celeste: { fondo: "bg-sky-700", boton: "text-sky-800", aro: "bg-sky-500/40", pestana: "bg-sky-700 text-white shadow" },
  petroleo: { fondo: "bg-teal-700", boton: "text-teal-800", aro: "bg-teal-500/40", pestana: "bg-teal-700 text-white shadow" },
  teja: { fondo: "bg-orange-700", boton: "text-orange-800", aro: "bg-orange-500/40", pestana: "bg-orange-700 text-white shadow" },
};
