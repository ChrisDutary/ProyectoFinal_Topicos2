/**
 * Posición de la mascota compañera cuando el usuario la arrastra. Lógica PURA.
 *
 * La posición se mide como distancia (px) desde el borde DERECHO e INFERIOR de
 * la ventana hasta el botón, igual que `right`/`bottom` en CSS. Así, si la
 * ventana cambia de tamaño, la mascota se queda "pegada" a la misma esquina.
 */

export type Posicion = { derecha: number; abajo: number };
export type Dimensiones = { ancho: number; alto: number };

/** Margen mínimo con los bordes de la ventana. */
export const MARGEN_BORDE = 8;
/** Zona inferior reservada para la barra de navegación del celular. */
export const RESERVA_NAV_MOVIL = 64;
/** Ancho desde el que no hay barra inferior (breakpoint `sm` de Tailwind). */
export const ANCHO_ESCRITORIO = 640;
/** Píxeles que hay que mover el dedo/ratón para que cuente como arrastre y no como toque. */
export const UMBRAL_ARRASTRE = 6;

/** Ajusta la posición para que el botón quede siempre dentro de la ventana (y sobre la barra móvil). */
export function limitarPosicion(pos: Posicion, ventana: Dimensiones, boton: Dimensiones): Posicion {
  const abajoMinimo = ventana.ancho < ANCHO_ESCRITORIO ? RESERVA_NAV_MOVIL + MARGEN_BORDE : MARGEN_BORDE;
  const derechaMax = Math.max(MARGEN_BORDE, ventana.ancho - boton.ancho - MARGEN_BORDE);
  const abajoMax = Math.max(abajoMinimo, ventana.alto - boton.alto - MARGEN_BORDE);
  return {
    derecha: Math.round(Math.min(Math.max(pos.derecha, MARGEN_BORDE), derechaMax)),
    abajo: Math.round(Math.min(Math.max(pos.abajo, abajoMinimo), abajoMax)),
  };
}

/** ¿El movimiento acumulado ya cuenta como arrastre? */
export function superaUmbral(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) >= UMBRAL_ARRASTRE;
}

export type Orientacion = {
  /** El panel y la burbuja se abren hacia arriba (botón en la mitad inferior) o hacia abajo. */
  vertical: "arriba" | "abajo";
  /** Se alinean al borde derecho del botón (botón a la derecha) o al izquierdo. */
  horizontal: "derecha" | "izquierda";
  /** Alto máximo (px) disponible para el panel del chat en esa dirección. */
  altoDisponible: number;
  /** Ancho máximo (px) para el panel sin salirse por el lado contrario al que se alinea. */
  anchoDisponible: number;
};

/** Hacia dónde abrir el chat y la burbuja según dónde quedó el botón. */
export function orientacion(pos: Posicion, ventana: Dimensiones, boton: Dimensiones, separacion = 12): Orientacion {
  const centroX = ventana.ancho - pos.derecha - boton.ancho / 2;
  const centroY = ventana.alto - pos.abajo - boton.alto / 2;
  const vertical = centroY >= ventana.alto / 2 ? "arriba" : "abajo";
  const horizontal = centroX >= ventana.ancho / 2 ? "derecha" : "izquierda";
  const espacio =
    vertical === "arriba"
      ? ventana.alto - pos.abajo - boton.alto - separacion - MARGEN_BORDE
      : pos.abajo - separacion - MARGEN_BORDE - (ventana.ancho < ANCHO_ESCRITORIO ? RESERVA_NAV_MOVIL : 0);
  const ancho =
    horizontal === "derecha" ? ventana.ancho - pos.derecha - MARGEN_BORDE : pos.derecha + boton.ancho - MARGEN_BORDE;
  return {
    vertical,
    horizontal,
    altoDisponible: Math.max(160, Math.floor(espacio)),
    anchoDisponible: Math.max(200, Math.floor(ancho)),
  };
}

/** Lee la posición guardada (texto JSON); null si no hay o está dañada. */
export function leerPosicion(texto: string | null): Posicion | null {
  if (!texto) return null;
  try {
    const dato: unknown = JSON.parse(texto);
    if (typeof dato !== "object" || dato === null) return null;
    const { derecha, abajo } = dato as Record<string, unknown>;
    if (typeof derecha !== "number" || typeof abajo !== "number") return null;
    if (!Number.isFinite(derecha) || !Number.isFinite(abajo)) return null;
    return { derecha, abajo };
  } catch {
    return null;
  }
}

export function serializarPosicion(pos: Posicion): string {
  return JSON.stringify({ derecha: Math.round(pos.derecha), abajo: Math.round(pos.abajo) });
}
