import { AvatarIlustrado } from "@/components/marca";
import { avatarDe } from "@/lib/marca/avatares";
import type { Especie } from "@/types/dominio";

export const NOMBRE_ESPECIE: Record<Especie, string> = { perro: "Perro", gato: "Gato" };

const TAMANOS = {
  sm: "size-10",
  md: "size-16",
  /** Botón flotante de la mascota compañera (52 px). */
  flotante: "size-13",
  lg: "size-28 sm:size-32",
} as const;

/**
 * CONTRATO (orquestador) · Imagen de la mascota en toda la app:
 * - Si tiene foto (URL firmada) → la foto.
 * - Si no → su avatar ilustrado elegido, o el de por defecto de su especie.
 * Se usa <img> porque la URL firmada de Supabase es temporal y externa.
 */
export function AvatarMascota({
  url,
  nombre,
  especie,
  avatar = null,
  tamano = "md",
}: {
  url: string | null | undefined;
  nombre: string;
  especie: Especie;
  /** Id de avatar guardado en la mascota (`mascota.avatar`). */
  avatar?: string | null;
  tamano?: keyof typeof TAMANOS;
}) {
  const clases = `${TAMANOS[tamano]} shrink-0 rounded-full`;
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt={`Foto de ${nombre}`} className={`${clases} object-cover ring-2 ring-white shadow`} />
    );
  }
  const ilustracion = avatarDe({ avatar, especie });
  return (
    <span className={`${clases} flex items-center justify-center bg-stone-100 ring-1 ring-stone-200`}>
      <AvatarIlustrado
        avatarId={ilustracion.id}
        titulo={`${nombre} (avatar ${ilustracion.nombre})`}
        className="size-[80%]"
      />
    </span>
  );
}
