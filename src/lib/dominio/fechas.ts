/**
 * Utilidades de fecha y cálculo de próxima fecha.
 * CONTRATO: firmas fijadas por el orquestador. Implementación: agente A2.
 * Todas las funciones son puras y trabajan con "YYYY-MM-DD" en UTC.
 */
import type { FechaISO, ReglaRefuerzo } from "@/types/dominio";

/** Zona horaria de referencia para "hoy". */
export const ZONA_HORARIA = "America/Panama";

const MS_POR_DIA = 86_400_000;
const PATRON_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;

const formateadorHoy = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA_HORARIA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Separa "YYYY-MM-DD" en números (mes 1–12). No valida: usar esFechaISO antes si hace falta. */
function partes(fecha: FechaISO): { anio: number; mes: number; dia: number } {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return { anio, mes, dia };
}

/** Milisegundos UTC de la medianoche de la fecha. */
function aUTC(fecha: FechaISO): number {
  const { anio, mes, dia } = partes(fecha);
  return Date.UTC(anio, mes - 1, dia);
}

/** Convierte milisegundos UTC a "YYYY-MM-DD". */
function desdeUTC(ms: number): FechaISO {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Días del mes (mes 1–12) en el año dado; maneja bisiestos. */
function diasDelMes(anio: number, mes: number): number {
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate();
}

/** Fecha de hoy en America/Panama como "YYYY-MM-DD". */
export function hoyISO(ahora: Date = new Date()): FechaISO {
  return formateadorHoy.format(ahora);
}

/** true si el string es una fecha válida "YYYY-MM-DD". */
export function esFechaISO(valor: string): boolean {
  const m = PATRON_FECHA.exec(valor);
  if (!m) return false;
  const anio = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  return mes >= 1 && mes <= 12 && dia >= 1 && dia <= diasDelMes(anio, mes);
}

/** Suma meses; si el día no existe en el mes destino usa el último día (31-ene + 1 = 28/29-feb). */
export function sumarMeses(fecha: FechaISO, meses: number): FechaISO {
  const { anio, mes, dia } = partes(fecha);
  const indice = anio * 12 + (mes - 1) + meses; // meses absolutos desde el año 0
  const anioDestino = Math.floor(indice / 12);
  const mesDestino = indice - anioDestino * 12 + 1;
  const diaDestino = Math.min(dia, diasDelMes(anioDestino, mesDestino));
  return desdeUTC(Date.UTC(anioDestino, mesDestino - 1, diaDestino));
}

export function sumarSemanas(fecha: FechaISO, semanas: number): FechaISO {
  return desdeUTC(aUTC(fecha) + semanas * 7 * MS_POR_DIA);
}

/** Días enteros de `desde` a `hasta` (negativo si hasta < desde). */
export function diferenciaEnDias(desde: FechaISO, hasta: FechaISO): number {
  return Math.round((aUTC(hasta) - aUTC(desde)) / MS_POR_DIA);
}

/** Semanas completas de vida a la fecha `hoy`. Nunca negativo (0 si nace después de `hoy`). */
export function edadEnSemanas(fechaNacimiento: FechaISO, hoy: FechaISO): number {
  return Math.max(0, Math.floor(diferenciaEnDias(fechaNacimiento, hoy) / 7));
}

/**
 * Próxima fecha de una aplicación.
 * - Si numeroDosis < dosis_iniciales → fecha + intervalo_inicial_semanas.
 * - En otro caso → fecha + intervalo_refuerzo_meses.
 * numeroDosis empieza en 1.
 * Lanza Error si la serie tiene más de una dosis y no hay intervalo inicial
 * (la BD lo impide con un CHECK; aquí se detecta un dato corrupto).
 */
export function calcularProximaFecha(
  fechaAplicacion: FechaISO,
  numeroDosis: number,
  regla: ReglaRefuerzo,
): FechaISO {
  if (numeroDosis < regla.dosis_iniciales) {
    if (regla.intervalo_inicial_semanas == null) {
      throw new Error("La regla tiene serie inicial pero no intervalo_inicial_semanas");
    }
    return sumarSemanas(fechaAplicacion, regla.intervalo_inicial_semanas);
  }
  return sumarMeses(fechaAplicacion, regla.intervalo_refuerzo_meses);
}

/**
 * Compara dos aplicaciones por fecha_aplicacion ascendente y, si empatan, por id.
 * Es el orden canónico de una serie; lo reutiliza estados.ts para elegir la última.
 */
export function compararPorFechaEId(
  a: { id: string; fecha_aplicacion: FechaISO },
  b: { id: string; fecha_aplicacion: FechaISO },
): number {
  if (a.fecha_aplicacion !== b.fecha_aplicacion) {
    return a.fecha_aplicacion < b.fecha_aplicacion ? -1 : 1;
  }
  if (a.id === b.id) return 0;
  return a.id < b.id ? -1 : 1;
}

/**
 * Recalcula la serie completa de una vacuna para UNA mascota (tras crear,
 * editar o borrar una aplicación). Ordena por fecha_aplicacion ascendente
 * (empate: por id), numera dosis 1..n y devuelve la próxima fecha de cada una.
 */
export function recalcularSerie(
  aplicaciones: { id: string; fecha_aplicacion: FechaISO }[],
  regla: ReglaRefuerzo,
): { id: string; numeroDosis: number; proxima_fecha: FechaISO }[] {
  return [...aplicaciones].sort(compararPorFechaEId).map((ap, i) => ({
    id: ap.id,
    numeroDosis: i + 1,
    proxima_fecha: calcularProximaFecha(ap.fecha_aplicacion, i + 1, regla),
  }));
}
