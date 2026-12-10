/**
 * CONTRATO · Catálogo de avatares ilustrados (datos puros, sin React).
 * Los dibujos SVG los implementa el agente A6 en src/components/marca/AvatarIlustrado.tsx,
 * uno por cada id de esta lista. El servidor valida el avatar con `esAvatarValido`.
 */
import type { Especie } from "@/types/dominio";

export const AVATARES = [
  // ------------------------------ Perros ------------------------------
  { id: "perro-mestizo", especie: "perro", nombre: "Mestizo" },
  { id: "perro-labrador", especie: "perro", nombre: "Labrador" },
  { id: "perro-beagle", especie: "perro", nombre: "Beagle" },
  { id: "perro-chihuahua", especie: "perro", nombre: "Chihuahua" },
  { id: "perro-pastor-aleman", especie: "perro", nombre: "Pastor alemán" },
  { id: "perro-husky", especie: "perro", nombre: "Husky" },
  { id: "perro-poodle", especie: "perro", nombre: "Poodle" },
  { id: "perro-bulldog-frances", especie: "perro", nombre: "Bulldog francés" },
  { id: "perro-dalmata", especie: "perro", nombre: "Dálmata" },
  { id: "perro-salchicha", especie: "perro", nombre: "Salchicha" },
  // ------------------------------- Gatos ------------------------------
  { id: "gato-comun", especie: "gato", nombre: "Común" },
  { id: "gato-siames", especie: "gato", nombre: "Siamés" },
  { id: "gato-persa", especie: "gato", nombre: "Persa" },
  { id: "gato-atigrado", especie: "gato", nombre: "Atigrado" },
  { id: "gato-negro", especie: "gato", nombre: "Negro" },
  { id: "gato-azul-ruso", especie: "gato", nombre: "Azul ruso" },
] as const satisfies readonly { id: string; especie: Especie; nombre: string }[];

export type Avatar = (typeof AVATARES)[number];
export type AvatarId = Avatar["id"];

/** Avatar que se usa si la mascota no tiene foto ni avatar elegido. */
export const AVATAR_POR_DEFECTO: Record<Especie, AvatarId> = {
  perro: "perro-mestizo",
  gato: "gato-comun",
};

/** Avatares disponibles para una especie (orden del catálogo). */
export function avataresDe(especie: Especie): Avatar[] {
  return AVATARES.filter((a) => a.especie === especie);
}

/** true si `id` existe en el catálogo y corresponde a la especie. */
export function esAvatarValido(id: string, especie: Especie): id is AvatarId {
  return AVATARES.some((a) => a.id === id && a.especie === especie);
}

/** Avatar a mostrar: el guardado si es válido para su especie; si no, el de por defecto. */
export function avatarDe(mascota: { avatar: string | null; especie: Especie }): Avatar {
  const id =
    mascota.avatar && esAvatarValido(mascota.avatar, mascota.especie)
      ? mascota.avatar
      : AVATAR_POR_DEFECTO[mascota.especie];
  return AVATARES.find((a) => a.id === id)!;
}
