/**
 * Frases de la mascota compañera (primera persona). Lógica PURA: la
 * aleatoriedad se inyecta como `aleatorio(): number` en [0, 1).
 */
import type { Especie } from "@/types/dominio";
import {
  NECESIDADES,
  UMBRAL_BIEN,
  nivel,
  ordenarPorUrgencia,
  type Necesidad,
  type ValoresNecesidades,
} from "./necesidades";

export type Aleatorio = () => number;

export type EstadoAviso = "vencida" | "proxima";

/** Aviso real de vacuna que se muestra en el chat (datos mínimos). */
export type AvisoVacuna = {
  vacuna: string;
  estado: EstadoAviso;
  /** proxima_fecha - hoy (negativo = días de atraso). */
  diasRestantes: number;
};

export type MensajeCompanero = {
  texto: string;
  tipo: "saludo" | "necesidad" | "vacuna" | "feliz" | "respuesta";
  /** Para los avisos de vacuna: enlace a la ficha de la mascota. */
  enlace?: string;
};

/** Saludo al aparecer: ladrido o maullido. */
export function saludo(especie: Especie): string {
  return especie === "perro" ? "¡Woof!" : "¡Miau!";
}

/**
 * Burbuja al aparecer: saludo + pista de que se puede tocar.
 * La primera vez (nunca ha abierto el chat) explica también que se puede arrastrar.
 */
export function mensajeBienvenida(especie: Especie, primeraVez: boolean): string {
  return primeraVez
    ? `${saludo(especie)} Tócame para cuidarme. También puedes arrastrarme.`
    : `${saludo(especie)} Tócame si quieres jugar.`;
}

/** Etiqueta corta de cada necesidad (barras). */
export function etiquetaNecesidad(necesidad: Necesidad, especie: Especie): string {
  switch (necesidad) {
    case "comida":
      return "Comida";
    case "actividad":
      return especie === "perro" ? "Paseo" : "Juego";
    case "higiene":
      return especie === "perro" ? "Baño" : "Aseo";
    case "carino":
      return "Cariño";
  }
}

/** Texto del botón de acción para cada necesidad. */
export function etiquetaAccion(necesidad: Necesidad, especie: Especie): string {
  switch (necesidad) {
    case "comida":
      return "Dar de comer";
    case "actividad":
      return especie === "perro" ? "Pasear" : "Jugar";
    case "higiene":
      return especie === "perro" ? "Bañar" : "Cepillar";
    case "carino":
      return "Acariciar";
  }
}

type Frases = Record<Necesidad, readonly string[]>;

/** Frases cuando una necesidad está baja o regular. */
const PIDE: Record<Especie, Frases> = {
  perro: {
    comida: ["Tengo hambre…", "¿Ya es hora de comer? Mi plato está vacío.", "Huelo croquetas… ¿son para mí?"],
    actividad: [
      "¡Es hora de pasear!",
      "Necesito salir al baño.",
      "Traje la correa, ¿salimos?",
    ],
    higiene: ["Ya me toca bañarme, ¡huelo a aventura!", "Creo que me revolqué en algo… ¿baño?"],
    carino: ["¿Me rascas detrás de la oreja?", "Te extraño, ¿me das un abrazo?"],
  },
  gato: {
    comida: ["Tengo hambre…", "Mi plato está vacío. Inaceptable.", "¿Eso que suena es una lata de atún?"],
    actividad: ["¿Jugamos con la varita?", "Me aburro, ¿me lanzas la pelotita?", "Quiero cazar algo… ¿un láser?"],
    higiene: ["Limpia mi arenero, porfa.", "Necesito que me cepilles, tengo nudos."],
    carino: ["Ronroneo si me acaricias.", "Puedes acariciarme… solo un poquito."],
  },
};

/** Respuestas tras atender una necesidad. */
const RESPUESTAS: Record<Especie, Frases> = {
  perro: {
    comida: ["¡Ñam, ñam! Gracias.", "¡Delicioso! Ya me siento mejor."],
    actividad: ["¡Qué paseo tan bueno! Olí todos los postes.", "¡Woof! Ya hice mis cosas afuera."],
    higiene: ["¡Quedé reluciente! Aunque el agua no me encanta.", "Ahora huelo a champú, ¡qué elegante!"],
    carino: ["¡Mueve, mueve la cola! Te quiero.", "Ahí, justo ahí. ¡Gracias!"],
  },
  gato: {
    comida: ["Ñam. Aceptable.", "Mmm, rico. Puedes retirarte."],
    actividad: ["¡La atrapé! Soy un gran cazador.", "¡Qué divertido! Otra vez… más tarde."],
    higiene: ["Gracias, mi pelaje brilla.", "Arenero limpio, gato feliz."],
    carino: ["Prrr… prrr…", "Está bien, te dejo acariciarme otro rato."],
  },
};

/** Frases cuando todo está bien. */
const FELIZ: Record<Especie, readonly string[]> = {
  perro: ["¡Estoy feliz! Gracias por cuidarme.", "¡Eres mi humano favorito!", "Todo en orden por aquí. ¡Woof!"],
  gato: ["Estoy satisfecho. Por ahora.", "Todo en orden. Puedes seguir con lo tuyo.", "Prrr… me siento muy bien."],
};

/** Elige un elemento con la función aleatoria inyectada. */
export function elegir<T>(lista: readonly T[], aleatorio: Aleatorio): T {
  if (lista.length === 0) throw new Error("La lista está vacía.");
  const r = aleatorio();
  const indice = Math.min(lista.length - 1, Math.max(0, Math.floor(r * lista.length)));
  return lista[indice];
}

export function fraseNecesidad(especie: Especie, necesidad: Necesidad, aleatorio: Aleatorio): string {
  return elegir(PIDE[especie][necesidad], aleatorio);
}

export function respuestaAccion(especie: Especie, necesidad: Necesidad, aleatorio: Aleatorio): string {
  return elegir(RESPUESTAS[especie][necesidad], aleatorio);
}

export function fraseFeliz(especie: Especie, aleatorio: Aleatorio): string {
  return elegir(FELIZ[especie], aleatorio);
}

/** Texto del aviso de vacuna, en primera persona. */
export function textoAvisoVacuna(aviso: AvisoVacuna): string {
  if (aviso.estado === "vencida") {
    const atraso = Math.abs(aviso.diasRestantes);
    const detalle = atraso === 1 ? "hace 1 día" : `hace ${atraso} días`;
    return `¡Me toca la vacuna ${aviso.vacuna}! Se venció ${detalle}.`;
  }
  if (aviso.diasRestantes <= 0) return `¡Hoy me toca la vacuna ${aviso.vacuna}!`;
  const plazo = aviso.diasRestantes === 1 ? "mañana" : `en ${aviso.diasRestantes} días`;
  return `¡Me toca la vacuna ${aviso.vacuna} ${plazo}!`;
}

/** Máximo de frases de necesidades que se muestran al abrir el chat. */
export const MAX_NECESIDADES_AL_ABRIR = 2;

/**
 * Mensajes al abrir el chat:
 *  1. Saludo (Woof/Miau).
 *  2. Avisos reales de vacunas (vencidas primero), con enlace a la ficha.
 *  3. Las necesidades por debajo de "bien", de la más baja a la más alta (máx. 2).
 *  4. Si no hay necesidades pendientes, una frase feliz.
 */
export function mensajesAlAbrir(opciones: {
  mascotaId: string;
  especie: Especie;
  valores: ValoresNecesidades;
  avisos: readonly AvisoVacuna[];
  aleatorio: Aleatorio;
}): MensajeCompanero[] {
  const { mascotaId, especie, valores, avisos, aleatorio } = opciones;
  const mensajes: MensajeCompanero[] = [{ texto: saludo(especie), tipo: "saludo" }];

  const ordenados = [...avisos].sort(
    (a, b) =>
      (a.estado === "vencida" ? 0 : 1) - (b.estado === "vencida" ? 0 : 1) ||
      a.diasRestantes - b.diasRestantes,
  );
  for (const aviso of ordenados) {
    mensajes.push({ texto: textoAvisoVacuna(aviso), tipo: "vacuna", enlace: `/mascotas/${mascotaId}` });
  }

  const pendientes = ordenarPorUrgencia(valores)
    .filter((n) => valores[n] < UMBRAL_BIEN)
    .slice(0, MAX_NECESIDADES_AL_ABRIR);
  for (const n of pendientes) {
    mensajes.push({ texto: fraseNecesidad(especie, n, aleatorio), tipo: "necesidad" });
  }
  if (pendientes.length === 0) {
    mensajes.push({ texto: fraseFeliz(especie, aleatorio), tipo: "feliz" });
  }
  return mensajes;
}

/**
 * Frase corta para la burbuja ocasional (con el chat cerrado). Si hay una
 * necesidad baja, la pide; si no, una de las que sea "regular" o una feliz.
 */
export function fraseOcasional(
  especie: Especie,
  valores: ValoresNecesidades,
  aleatorio: Aleatorio,
): string {
  const masBaja = ordenarPorUrgencia(valores)[0];
  if (nivel(valores[masBaja]) !== "bien") return fraseNecesidad(especie, masBaja, aleatorio);
  // Todo bien: a veces saluda, a veces dice algo feliz.
  return aleatorio() < 0.5 ? saludo(especie) : fraseFeliz(especie, aleatorio);
}

/** Todas las frases (para pruebas: sin emojis, no vacías). */
export function todasLasFrases(): string[] {
  const lista: string[] = [];
  for (const especie of ["perro", "gato"] as const) {
    for (const n of NECESIDADES) lista.push(...PIDE[especie][n], ...RESPUESTAS[especie][n]);
    lista.push(...FELIZ[especie], saludo(especie), mensajeBienvenida(especie, true), mensajeBienvenida(especie, false));
  }
  return lista;
}
