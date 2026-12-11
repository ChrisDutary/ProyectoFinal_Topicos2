"use client";

import { useSyncExternalStore } from "react";

/**
 * Acceso seguro a localStorage / sessionStorage para la mascota compañera.
 * - Todo va en try/catch (modo privado, almacenamiento bloqueado, etc.).
 * - Si el almacenamiento falla, se usa una copia en memoria para que la
 *   interacción siga funcionando durante la visita.
 * - `useAlmacenLocal` usa `useSyncExternalStore`: en el servidor y en la
 *   hidratación devuelve null, así no hay diferencias de HTML.
 */

const EVENTO = "vacupet:companero:almacen";
const memoria = new Map<string, string>();

type Area = "localStorage" | "sessionStorage";

export function leer(area: Area, clave: string): string | null {
  try {
    return window[area].getItem(clave) ?? memoria.get(`${area}:${clave}`) ?? null;
  } catch {
    return memoria.get(`${area}:${clave}`) ?? null;
  }
}

export function escribir(area: Area, clave: string, valor: string): void {
  memoria.set(`${area}:${clave}`, valor);
  try {
    window[area].setItem(clave, valor);
  } catch {
    // Sin almacenamiento: queda solo en memoria.
  }
  window.dispatchEvent(new Event(EVENTO));
}

export function borrar(area: Area, clave: string): void {
  memoria.delete(`${area}:${clave}`);
  try {
    window[area].removeItem(clave);
  } catch {
    // Sin almacenamiento: ya se borró de memoria.
  }
  window.dispatchEvent(new Event(EVENTO));
}

function suscribirVentana(aviso: () => void): () => void {
  window.addEventListener("resize", aviso);
  return () => window.removeEventListener("resize", aviso);
}

/** Tamaño de la ventana como texto "ancho x alto" (null en el servidor). */
export function useTamanoVentana(): string | null {
  return useSyncExternalStore(
    suscribirVentana,
    () => `${window.innerWidth}x${window.innerHeight}`,
    () => null,
  );
}

function suscribir(aviso: () => void): () => void {
  window.addEventListener("storage", aviso);
  window.addEventListener(EVENTO, aviso);
  return () => {
    window.removeEventListener("storage", aviso);
    window.removeEventListener(EVENTO, aviso);
  };
}

/** Valor (texto) guardado en localStorage bajo `clave`; null en el servidor o si no hay. */
export function useAlmacenLocal(clave: string): string | null {
  return useSyncExternalStore(
    suscribir,
    () => leer("localStorage", clave),
    () => null,
  );
}
