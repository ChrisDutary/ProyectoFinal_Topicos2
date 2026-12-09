/**
 * Utilidades del calendario mensual. Módulo PURO (A3 · Interfaz).
 * La semana empieza en lunes.
 */
import type { FechaISO } from "@/types/dominio";

export type Mes = { anio: number; mes: number }; // mes 1–12

export type CeldaCalendario = {
  fecha: FechaISO;
  dia: number;
  /** false si la celda pertenece al mes anterior o siguiente (relleno). */
  delMes: boolean;
};

export const NOMBRES_MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

export const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;
export const DIAS_SEMANA_LARGOS = [
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
  "domingo",
] as const;

const PATRON_MES = /^(\d{4})-(\d{2})$/;

const dos = (n: number) => String(n).padStart(2, "0");

/** {2026, 3} → "2026-03". */
export function claveMes({ anio, mes }: Mes): string {
  return `${anio}-${dos(mes)}`;
}

/** Mes de una fecha ISO. */
export function mesDeFecha(fecha: FechaISO): Mes {
  const [anio, mes] = fecha.split("-").map(Number);
  return { anio, mes };
}

/**
 * Interpreta `?mes=YYYY-MM`. Si falta o no es válido, devuelve el mes de `hoy`.
 * Acepta años entre 2000 y 2100.
 */
export function parsearMes(valor: unknown, hoy: FechaISO): Mes {
  if (typeof valor === "string") {
    const m = PATRON_MES.exec(valor);
    if (m) {
      const anio = Number(m[1]);
      const mes = Number(m[2]);
      if (mes >= 1 && mes <= 12 && anio >= 2000 && anio <= 2100) return { anio, mes };
    }
  }
  return mesDeFecha(hoy);
}

/** Suma `n` meses (puede ser negativo). */
export function desplazarMes({ anio, mes }: Mes, n: number): Mes {
  const indice = anio * 12 + (mes - 1) + n;
  const nuevoAnio = Math.floor(indice / 12);
  return { anio: nuevoAnio, mes: indice - nuevoAnio * 12 + 1 };
}

/** "Marzo 2026". */
export function tituloMes({ anio, mes }: Mes): string {
  return `${NOMBRES_MESES[mes - 1]} ${anio}`;
}

function fechaDesdeUTC(ms: number): FechaISO {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Grilla del mes en semanas de 7 días (lunes a domingo), con relleno de los
 * meses vecinos. Siempre 4–6 filas completas.
 */
export function construirGrillaMes({ anio, mes }: Mes): CeldaCalendario[][] {
  const primero = Date.UTC(anio, mes - 1, 1);
  const diasMes = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  // getUTCDay: 0 = domingo … 6 = sábado → índice con lunes = 0.
  const desfase = (new Date(primero).getUTCDay() + 6) % 7;
  const totalCeldas = Math.ceil((desfase + diasMes) / 7) * 7;

  const semanas: CeldaCalendario[][] = [];
  for (let i = 0; i < totalCeldas; i++) {
    const ms = primero + (i - desfase) * 86_400_000;
    const fecha = fechaDesdeUTC(ms);
    const celda: CeldaCalendario = {
      fecha,
      dia: new Date(ms).getUTCDate(),
      delMes: i >= desfase && i < desfase + diasMes,
    };
    if (i % 7 === 0) semanas.push([]);
    semanas[semanas.length - 1].push(celda);
  }
  return semanas;
}

/** true si la fecha pertenece al mes. */
export function estaEnMes(fecha: FechaISO, m: Mes): boolean {
  return fecha.startsWith(`${claveMes(m)}-`);
}

/** Agrupa elementos por una fecha (clave "YYYY-MM-DD"), conservando el orden. */
export function agruparPorFecha<T>(lista: T[], fecha: (x: T) => FechaISO): Map<FechaISO, T[]> {
  const mapa = new Map<FechaISO, T[]>();
  for (const x of lista) {
    const clave = fecha(x);
    const grupo = mapa.get(clave);
    if (grupo) grupo.push(x);
    else mapa.set(clave, [x]);
  }
  return mapa;
}

/** "2026-03-05" → "jueves 5 de marzo". */
export function fechaLarga(fecha: FechaISO): string {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const dow = (new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay() + 6) % 7;
  return `${DIAS_SEMANA_LARGOS[dow]} ${dia} de ${NOMBRES_MESES[mes - 1].toLowerCase()}`;
}
