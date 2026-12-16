/**
 * Funciones puras para elegir qué mostrar en la sección "Cuidado".
 */
import type { Mascota } from "@/types/dominio";
import { DESTACADOS, ELEMENTOS_CUIDADO } from "./contenido";
import type { Destacado, ElementoCuidado, Especie, PestanaCuidado } from "./tipos";

export const PESTANAS: readonly { id: PestanaCuidado; etiqueta: string }[] = [
  { id: "aseo", etiqueta: "Aseo" },
  { id: "salud", etiqueta: "Salud" },
  { id: "rutina", etiqueta: "Rutina" },
];

export const ESPECIES: readonly { id: Especie; etiqueta: string }[] = [
  { id: "perro", etiqueta: "Perro" },
  { id: "gato", etiqueta: "Gato" },
];

/** Tarjeta destacada de la pestaña para la especie (siempre existe; lo garantizan las pruebas). */
export function destacadoDe(
  especie: Especie,
  pestana: PestanaCuidado,
  destacados: readonly Destacado[] = DESTACADOS,
): Destacado | undefined {
  return destacados.find((d) => d.especie === especie && d.pestana === pestana);
}

/**
 * Tarjetas de la grilla: elementos de la pestaña que aplican a la especie,
 * sin repetir la guía que ya abre la tarjeta destacada. Conserva el orden del contenido.
 */
export function elementosDe(
  especie: Especie,
  pestana: PestanaCuidado,
  elementos: readonly ElementoCuidado[] = ELEMENTOS_CUIDADO,
  destacados: readonly Destacado[] = DESTACADOS,
): ElementoCuidado[] {
  const idDestacado = destacadoDe(especie, pestana, destacados)?.guiaId;
  return elementos.filter(
    (e) => e.pestana === pestana && e.especies.includes(especie) && e.id !== idDestacado,
  );
}

/** Busca un elemento por id. */
export function elementoPorId(
  id: string,
  elementos: readonly ElementoCuidado[] = ELEMENTOS_CUIDADO,
): ElementoCuidado | undefined {
  return elementos.find((e) => e.id === id);
}

/**
 * Mascota que representa a una especie: la principal si es de esa especie;
 * si no, la primera de esa especie (la lista ya viene ordenada por nombre).
 */
export function mascotaDeEspecie<M extends Pick<Mascota, "especie" | "principal">>(
  mascotas: readonly M[],
  especie: Especie,
): M | undefined {
  const deEspecie = mascotas.filter((m) => m.especie === especie);
  return deEspecie.find((m) => m.principal) ?? deEspecie[0];
}

/** Especie inicial: la de la mascota principal, si no la de la primera, si no "perro". */
export function especieInicial(mascotas: readonly Pick<Mascota, "especie" | "principal">[]): Especie {
  return (mascotas.find((m) => m.principal) ?? mascotas[0])?.especie ?? "perro";
}

// ------------------------------------------------------------------ favoritos

/** Lee la lista de favoritos guardada (JSON) tolerando valores corruptos. */
export function parsearFavoritos(crudo: string | null | undefined): string[] {
  if (!crudo) return [];
  try {
    const valor: unknown = JSON.parse(crudo);
    if (!Array.isArray(valor)) return [];
    return [...new Set(valor.filter((v): v is string => typeof v === "string"))];
  } catch {
    return [];
  }
}

/** Agrega o quita un id de favoritos (devuelve una lista nueva). */
export function alternarFavorito(favoritos: readonly string[], id: string): string[] {
  return favoritos.includes(id) ? favoritos.filter((f) => f !== id) : [...favoritos, id];
}
