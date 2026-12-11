/**
 * Elección de la mascota compañera y avisos de vacunas por mascota. Lógica PURA.
 */
import type { EstadoVacuna } from "@/types/dominio";
import type { AvisoVacuna } from "./mensajes";

/** Claves de almacenamiento del navegador. */
export const CLAVE_SELECCION = "vacupet:companero:seleccion";
export const CLAVE_SALUDO = "vacupet:companero:saludo";
/** Dónde dejó el usuario el botón flotante (JSON `{ derecha, abajo }`). */
export const CLAVE_POSICION = "vacupet:companero:posicion";
/** "1" cuando el usuario ya abrió el chat alguna vez (deja de mostrar la pista larga). */
export const CLAVE_CONOCIDA = "vacupet:companero:conocida";
export function claveNecesidades(mascotaId: string): string {
  return `vacupet:companero:necesidades:${mascotaId}`;
}

/** Máximo de avisos de vacuna por mascota que se envían al cliente. */
export const MAX_AVISOS = 3;

type Candidata = { id: string; principal: boolean; created_at: string };

/**
 * Ordena las mascotas para el selector: primero la principal
 * (`principal === true`), luego por `created_at` ascendente (y por id en empate).
 * Si ninguna es principal, la primera es la registrada primero.
 */
export function ordenarCandidatas<T extends Candidata>(mascotas: readonly T[]): T[] {
  return [...mascotas].sort((a, b) => {
    if (a.principal !== b.principal) return a.principal ? -1 : 1;
    if (a.created_at !== b.created_at) return a.created_at < b.created_at ? -1 : 1;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

/** La mascota principal según las reglas de `ordenarCandidatas`; null si no hay. */
export function elegirPrincipal<T extends Candidata>(mascotas: readonly T[]): T | null {
  return ordenarCandidatas(mascotas)[0] ?? null;
}

/**
 * Id de la compañera a mostrar: la elegida por el usuario (guardada) si
 * sigue existiendo; si no, la principal.
 */
export function resolverCompanera(
  ids: readonly string[],
  idGuardado: string | null | undefined,
  idPrincipal: string,
): string {
  if (idGuardado && ids.includes(idGuardado)) return idGuardado;
  return idPrincipal;
}

type AlertaVacuna = {
  mascota_id: string;
  vacuna_nombre: string;
  estado: EstadoVacuna;
  diasRestantes: number;
};

/**
 * Agrupa las alertas (resultado de `alertas()` de dominio) por mascota,
 * dejando solo nombre de vacuna, estado y días. Máximo `MAX_AVISOS` por
 * mascota, vencidas primero y luego por días restantes.
 */
export function avisosPorMascota(alertas: readonly AlertaVacuna[]): Record<string, AvisoVacuna[]> {
  const mapa: Record<string, AvisoVacuna[]> = {};
  const ordenadas = [...alertas]
    .filter((a) => a.estado !== "al_dia")
    .sort(
      (a, b) =>
        (a.estado === "vencida" ? 0 : 1) - (b.estado === "vencida" ? 0 : 1) ||
        a.diasRestantes - b.diasRestantes,
    );
  for (const a of ordenadas) {
    const lista = (mapa[a.mascota_id] ??= []);
    if (lista.length < MAX_AVISOS) {
      lista.push({
        vacuna: a.vacuna_nombre,
        estado: a.estado as AvisoVacuna["estado"],
        diasRestantes: a.diasRestantes,
      });
    }
  }
  return mapa;
}
