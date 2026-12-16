"use client";

/**
 * Valores guardados en el navegador (localStorage) para la sección "Cuidado".
 * Se leen con `useSyncExternalStore` (sin desajustes de hidratación: el servidor ve `null`).
 * Todo acceso va en try/catch y hay una copia en memoria: si el almacenamiento está
 * bloqueado (modo privado), la interfaz sigue funcionando durante la sesión.
 */
import { useSyncExternalStore } from "react";

const EVENTO = "vacupet:cuidado-almacen";
const memoria = new Map<string, string | null>();

function leer(clave: string): string | null {
  if (memoria.has(clave)) return memoria.get(clave) ?? null;
  try {
    return window.localStorage.getItem(clave);
  } catch {
    return null;
  }
}

/** Guarda (o borra con `null`) un valor y avisa a los componentes suscritos. */
export function guardarValor(clave: string, valor: string | null): void {
  memoria.set(clave, valor);
  try {
    if (valor === null) window.localStorage.removeItem(clave);
    else window.localStorage.setItem(clave, valor);
  } catch {
    // Sin almacenamiento: queda solo en memoria.
  }
  window.dispatchEvent(new Event(EVENTO));
}

function suscribir(avisar: () => void): () => void {
  const alCambiarOtraPestana = (e: StorageEvent) => {
    if (e.key) memoria.delete(e.key);
    avisar();
  };
  window.addEventListener("storage", alCambiarOtraPestana);
  window.addEventListener(EVENTO, avisar);
  return () => {
    window.removeEventListener("storage", alCambiarOtraPestana);
    window.removeEventListener(EVENTO, avisar);
  };
}

/** Texto guardado bajo `clave` (o `null`). Se actualiza al llamar a `guardarValor`. */
export function useValorGuardado(clave: string): string | null {
  return useSyncExternalStore(
    suscribir,
    () => leer(clave),
    () => null,
  );
}
