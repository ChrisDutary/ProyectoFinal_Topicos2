/**
 * Necesidades de la mascota compañera (estilo tamagotchi). Lógica PURA:
 * el tiempo (`ahora`, en ms) siempre se inyecta para poder probarla.
 *
 * Cada necesidad va de 0 (urgente) a 100 (satisfecha) y baja con el tiempo
 * real según su tasa. El estado se guarda con la marca de tiempo de la
 * última actualización; al leerlo se aplica el decaimiento transcurrido.
 */

export const NECESIDADES = ["comida", "actividad", "higiene", "carino"] as const;
export type Necesidad = (typeof NECESIDADES)[number];

export type ValoresNecesidades = Record<Necesidad, number>;

export type EstadoNecesidades = {
  valores: ValoresNecesidades;
  /** Marca de tiempo (ms) de la última actualización. */
  actualizadoEn: number;
};

export type Nivel = "bien" | "regular" | "bajo";

export const MAXIMO = 100;
export const VALOR_INICIAL = 80;
const MS_POR_HORA = 60 * 60 * 1000;

/** Puntos que pierde cada necesidad por hora. */
export const TASAS_POR_HORA: ValoresNecesidades = {
  comida: 6, // ~13 h de lleno a vacío desde el valor inicial
  actividad: 5,
  higiene: 1.5, // el baño se necesita cada pocos días
  carino: 4,
};

/** Cambios que produce cada acción (la necesidad atendida sube; algunas bajan un poco). */
export const EFECTOS_ACCION: Record<Necesidad, Partial<ValoresNecesidades>> = {
  comida: { comida: 40 },
  actividad: { actividad: 35, comida: -5, higiene: -5 },
  higiene: { higiene: 60, carino: 5 },
  carino: { carino: 30 },
};

/** Umbrales de nivel (inclusive). */
export const UMBRAL_BIEN = 60;
export const UMBRAL_REGULAR = 30;

function limitar(valor: number): number {
  if (!Number.isFinite(valor)) return 0;
  return Math.min(MAXIMO, Math.max(0, valor));
}

/** Estado nuevo con todas las necesidades en el valor inicial. */
export function estadoInicial(ahora: number): EstadoNecesidades {
  const valores = {} as ValoresNecesidades;
  for (const n of NECESIDADES) valores[n] = VALOR_INICIAL;
  return { valores, actualizadoEn: ahora };
}

/**
 * Aplica el decaimiento desde `actualizadoEn` hasta `ahora`.
 * Si el reloj retrocedió (ahora < actualizadoEn) no hay decaimiento.
 */
export function decaer(estado: EstadoNecesidades, ahora: number): EstadoNecesidades {
  const horas = Math.max(0, ahora - estado.actualizadoEn) / MS_POR_HORA;
  const valores = {} as ValoresNecesidades;
  for (const n of NECESIDADES) {
    valores[n] = limitar(estado.valores[n] - TASAS_POR_HORA[n] * horas);
  }
  return { valores, actualizadoEn: Math.max(ahora, estado.actualizadoEn) };
}

/** Decae hasta `ahora` y aplica los efectos de la acción sobre la necesidad indicada. */
export function aplicarAccion(
  estado: EstadoNecesidades,
  necesidad: Necesidad,
  ahora: number,
): EstadoNecesidades {
  const actual = decaer(estado, ahora);
  const valores = { ...actual.valores };
  for (const [n, delta] of Object.entries(EFECTOS_ACCION[necesidad]) as [Necesidad, number][]) {
    valores[n] = limitar(valores[n] + delta);
  }
  return { valores, actualizadoEn: actual.actualizadoEn };
}

export function nivel(valor: number): Nivel {
  if (valor >= UMBRAL_BIEN) return "bien";
  if (valor >= UMBRAL_REGULAR) return "regular";
  return "bajo";
}

/**
 * Necesidades ordenadas de la más baja a la más alta. En empate se respeta
 * el orden de `NECESIDADES` (comida primero).
 */
export function ordenarPorUrgencia(valores: ValoresNecesidades): Necesidad[] {
  return [...NECESIDADES].sort((a, b) => valores[a] - valores[b]);
}

/** La necesidad más baja. */
export function necesidadMasBaja(valores: ValoresNecesidades): Necesidad {
  return ordenarPorUrgencia(valores)[0];
}

/** Serializa el estado para guardarlo (localStorage). */
export function serializarEstado(estado: EstadoNecesidades): string {
  return JSON.stringify(estado);
}

/**
 * Lee un estado guardado. Si el texto falta o es inválido devuelve el estado
 * inicial en `ahora`. Los valores fuera de rango se limitan a 0–100 y los
 * que faltan toman el valor inicial.
 */
export function leerEstado(texto: string | null | undefined, ahora: number): EstadoNecesidades {
  if (!texto) return estadoInicial(ahora);
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return estadoInicial(ahora);
  }
  if (typeof datos !== "object" || datos === null) return estadoInicial(ahora);
  const { valores, actualizadoEn } = datos as { valores?: unknown; actualizadoEn?: unknown };
  if (typeof actualizadoEn !== "number" || !Number.isFinite(actualizadoEn)) return estadoInicial(ahora);
  if (typeof valores !== "object" || valores === null) return estadoInicial(ahora);

  const leidos = valores as Record<string, unknown>;
  const resultado = {} as ValoresNecesidades;
  for (const n of NECESIDADES) {
    const v = leidos[n];
    resultado[n] = typeof v === "number" ? limitar(v) : VALOR_INICIAL;
  }
  return { valores: resultado, actualizadoEn };
}
