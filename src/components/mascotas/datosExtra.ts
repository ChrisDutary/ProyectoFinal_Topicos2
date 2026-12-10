/**
 * Textos de los datos extra (opcionales) de la mascota, compartidos por la
 * ficha, la tarjeta y el carnet PDF. Módulo PURO.
 */
import type { MascotaRow as Mascota, SexoMascota } from "@/types/database";

export const NOMBRE_SEXO: Record<SexoMascota, string> = { macho: "Macho", hembra: "Hembra" };

/** "Sí"/"No" de esterilizado; null si no se informó. */
export function textoEsterilizado(valor: boolean | null): string | null {
  if (valor === null) return null;
  return valor ? "Sí" : "No";
}

/** Etiqueta concordada con el sexo: "Esterilizada" / "Esterilizado" / "Esterilizado/a". */
export function etiquetaEsterilizado(sexo: SexoMascota | null): string {
  if (sexo === "hembra") return "Esterilizada";
  if (sexo === "macho") return "Esterilizado";
  return "Esterilizado/a";
}

/** Pares etiqueta/valor de los datos extra informados (omite los vacíos). */
export function datosExtraMascota(
  m: Pick<Mascota, "sexo" | "esterilizado" | "color" | "microchip">,
): [string, string][] {
  const pares: [string, string][] = [];
  if (m.sexo) pares.push(["Sexo", NOMBRE_SEXO[m.sexo]]);
  const esterilizado = textoEsterilizado(m.esterilizado);
  if (esterilizado) pares.push([etiquetaEsterilizado(m.sexo), esterilizado]);
  if (m.color) pares.push(["Color / pelaje", m.color]);
  if (m.microchip) pares.push(["Microchip", m.microchip]);
  return pares;
}
