/**
 * Selección de avatar en el formulario de mascota. Módulo PURO.
 */
import { AVATAR_POR_DEFECTO, esAvatarValido, type AvatarId } from "@/lib/marca/avatares";
import type { Especie } from "@/types/dominio";

/**
 * Avatar que debe quedar marcado para `especie`: el actual si pertenece a esa
 * especie; si no (vacío, inválido o de la otra especie), el de por defecto.
 */
export function avatarParaEspecie(actual: string | null | undefined, especie: Especie): AvatarId {
  return actual && esAvatarValido(actual, especie) ? actual : AVATAR_POR_DEFECTO[especie];
}

/** Normaliza el valor de especie que llega del formulario ("perro" por defecto). */
export function especieValida(valor: string | null | undefined): Especie {
  return valor === "gato" ? "gato" : "perro";
}
