/**
 * Edad legible de una mascota. Módulo PURO (A3 · Interfaz).
 * Fechas "YYYY-MM-DD"; `hoy` se inyecta para no depender del reloj.
 */
import type { FechaISO } from "@/types/dominio";
import { edadEnSemanas } from "@/lib/dominio/fechas";

/** Menos de estas semanas → la edad se expresa en semanas. */
export const SEMANAS_LIMITE = 16;

function plural(n: number, singular: string, pluralTexto: string): string {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

/** Meses completos entre dos fechas (0 si `hasta` es anterior). */
export function mesesCompletos(desde: FechaISO, hasta: FechaISO): number {
  const [a1, m1, d1] = desde.split("-").map(Number);
  const [a2, m2, d2] = hasta.split("-").map(Number);
  let meses = (a2 - a1) * 12 + (m2 - m1);
  if (d2 < d1) {
    // El mes en curso no está completo, salvo que `hasta` sea el último día
    // de su mes (p. ej. 31-ene → 28-feb cuenta como 1 mes).
    const ultimoDia = new Date(Date.UTC(a2, m2, 0)).getUTCDate();
    if (d2 !== ultimoDia) meses -= 1;
  }
  return Math.max(0, meses);
}

/**
 * - Menos de 16 semanas → "10 semanas" ("1 semana", "Recién nacido" si 0).
 * - Menos de 1 año → "5 meses".
 * - Desde 1 año → "2 años 3 meses" / "1 año" / "3 años".
 */
export function edadLegible(fechaNacimiento: FechaISO, hoy: FechaISO): string {
  const semanas = edadEnSemanas(fechaNacimiento, hoy);
  if (semanas < SEMANAS_LIMITE) {
    return semanas === 0 ? "Recién nacido" : plural(semanas, "semana", "semanas");
  }
  const meses = mesesCompletos(fechaNacimiento, hoy);
  const anios = Math.floor(meses / 12);
  const resto = meses % 12;
  if (anios === 0) return plural(Math.max(meses, 1), "mes", "meses");
  if (resto === 0) return plural(anios, "año", "años");
  return `${plural(anios, "año", "años")} ${plural(resto, "mes", "meses")}`;
}
