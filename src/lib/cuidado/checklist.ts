/**
 * Lista de verificación semanal de aseo (por especie).
 * El progreso se guarda en el navegador como JSON `{ semana, hechas }`, donde
 * `semana` es el lunes de la semana (YYYY-MM-DD). Al cambiar de semana se reinicia solo.
 */
import type { Especie, TareaChecklist } from "./tipos";

export const TAREAS_SEMANA: Record<Especie, readonly TareaChecklist[]> = {
  perro: [
    { id: "cepillado", texto: "Cepillar el pelo", detalle: "2 a 3 veces por semana; a diario si es de pelo largo." },
    { id: "dientes", texto: "Cepillar los dientes", detalle: "Idealmente a diario, mínimo 3 veces." },
    { id: "oidos", texto: "Revisar y limpiar orejas", detalle: "Solo la parte visible, con limpiador ótico." },
    { id: "ojos", texto: "Limpiar ojos y lagañas", detalle: "Una gasa húmeda por ojo." },
    { id: "patas", texto: "Revisar patas y almohadillas", detalle: "Busca cortes, espinas o piedritas." },
    { id: "unas", texto: "Revisar el largo de las uñas", detalle: "Si suenan al caminar, toca cortar." },
    { id: "parasitos", texto: "Buscar pulgas y garrapatas", detalle: "Lomo, orejas, axilas y entre los dedos." },
    { id: "cama", texto: "Lavar cama, platos y juguetes", detalle: "Agua caliente y jabón neutro." },
  ],
  gato: [
    { id: "arenero", texto: "Limpiar el arenero cada día", detalle: "Retira desechos a diario." },
    { id: "arena", texto: "Cambiar la arena", detalle: "Cambio total cada 1 a 2 semanas." },
    { id: "cepillado", texto: "Cepillar el pelo", detalle: "1 a 2 veces; a diario si es de pelo largo." },
    { id: "dientes", texto: "Cepillar los dientes", detalle: "Poco a poco, varias veces por semana." },
    { id: "oidos", texto: "Revisar orejas y ojos", detalle: "Limpia solo lo visible con una gasa." },
    { id: "unas", texto: "Revisar las uñas", detalle: "Corta solo las puntas si están largas." },
    { id: "parasitos", texto: "Buscar pulgas", detalle: "Peine fino en lomo y base de la cola." },
    { id: "fuente", texto: "Lavar comedero y fuente de agua", detalle: "Agua fresca todos los días." },
  ],
};

export type EstadoChecklist = { semana: string; hechas: string[] };

/** Clave de localStorage del checklist de una especie. */
export function claveChecklist(especie: Especie): string {
  return `vacupet:cuidado:checklist:${especie}`;
}

/** Lunes (YYYY-MM-DD) de la semana de una fecha ISO "YYYY-MM-DD". */
export function inicioSemana(fechaISO: string): string {
  const [a, m, d] = fechaISO.split("-").map(Number);
  const fecha = new Date(Date.UTC(a, m - 1, d));
  const dia = fecha.getUTCDay(); // 0 = domingo
  const atras = (dia + 6) % 7; // días desde el lunes
  fecha.setUTCDate(fecha.getUTCDate() - atras);
  return fecha.toISOString().slice(0, 10);
}

/**
 * Lee el progreso guardado. Si es de otra semana, está corrupto o tiene ids
 * desconocidos, devuelve el estado limpio de la semana actual.
 */
export function parsearChecklist(
  crudo: string | null | undefined,
  semanaActual: string,
  idsValidos: readonly string[],
): EstadoChecklist {
  const vacio = { semana: semanaActual, hechas: [] };
  if (!crudo) return vacio;
  try {
    const valor: unknown = JSON.parse(crudo);
    if (typeof valor !== "object" || valor === null) return vacio;
    const { semana, hechas } = valor as Record<string, unknown>;
    if (semana !== semanaActual || !Array.isArray(hechas)) return vacio;
    const validas = new Set(idsValidos);
    return {
      semana: semanaActual,
      hechas: [...new Set(hechas.filter((h): h is string => typeof h === "string" && validas.has(h)))],
    };
  } catch {
    return vacio;
  }
}

/** Marca o desmarca una tarea (devuelve un estado nuevo). */
export function alternarTarea(estado: EstadoChecklist, id: string): EstadoChecklist {
  const hechas = estado.hechas.includes(id)
    ? estado.hechas.filter((h) => h !== id)
    : [...estado.hechas, id];
  return { semana: estado.semana, hechas };
}

/** Porcentaje entero (0–100) de tareas hechas. */
export function progresoChecklist(estado: EstadoChecklist, total: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.min(estado.hechas.length, total) / total) * 100);
}
