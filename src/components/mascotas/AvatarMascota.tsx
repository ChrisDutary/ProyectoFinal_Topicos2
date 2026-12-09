import type { Especie } from "@/types/dominio";

export const EMOJI_ESPECIE: Record<Especie, string> = { perro: "🐶", gato: "🐱" };
export const NOMBRE_ESPECIE: Record<Especie, string> = { perro: "Perro", gato: "Gato" };

const TAMANOS = {
  md: "size-16 text-3xl",
  lg: "size-28 text-6xl sm:size-32",
} as const;

/**
 * Foto de la mascota (URL firmada) o, si no tiene, un avatar con emoji.
 * Se usa <img> porque la URL firmada de Supabase es temporal y externa.
 */
export function AvatarMascota({
  url,
  nombre,
  especie,
  tamano = "md",
}: {
  url: string | null | undefined;
  nombre: string;
  especie: Especie;
  tamano?: keyof typeof TAMANOS;
}) {
  const clases = `${TAMANOS[tamano]} shrink-0 rounded-full`;
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt={`Foto de ${nombre}`} className={`${clases} object-cover ring-2 ring-white shadow`} />
    );
  }
  return (
    <span
      role="img"
      aria-label={`${NOMBRE_ESPECIE[especie]} sin foto`}
      className={`${clases} flex items-center justify-center bg-emerald-50 ring-1 ring-emerald-100`}
    >
      {EMOJI_ESPECIE[especie]}
    </span>
  );
}
