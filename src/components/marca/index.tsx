/**
 * CONTRATO · Identidad visual (logo, íconos y avatares).
 * - Íconos y logo: minimalista LINEAL — trazo `currentColor`, sin rellenos (salvo la
 *   huella del logo), stroke-width uniforme y extremos redondeados.
 * - Avatares (Fase 5b): A COLOR, estilo flat — rellenos planos por raza y contorno oscuro.
 * Todos son SVG inline, sin emojis, componentes de servidor puros.
 *
 * Los dibujos viven en `dibujos-iconos.tsx` y `dibujos-avatares.tsx` (un `Record`
 * por nombre/id, así TypeScript obliga a cubrir todos).
 */
import type { ReactNode, SVGProps } from "react";
import { AVATARES, type AvatarId } from "@/lib/marca/avatares";
import { CONTORNO, DIBUJOS_AVATAR } from "./dibujos-avatares";
import { DIBUJOS_ICONO } from "./dibujos-iconos";
import type { NombreIcono } from "./nombres";

export { NOMBRES_ICONO, type NombreIcono } from "./nombres";

type PropsSvg = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Texto accesible. Si se omite, el ícono es decorativo (aria-hidden). */
  titulo?: string;
};

function Svg({ titulo, children, ...props }: PropsSvg & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      {...props}
    >
      {titulo && <title>{titulo}</title>}
      {children}
    </svg>
  );
}

/** Ícono lineal de 24×24. Tamaño con className (p. ej. "size-5"). */
export function Icono({ nombre, ...props }: PropsSvg & { nombre: NombreIcono }) {
  return (
    <Svg data-icono={nombre} {...props}>
      {DIBUJOS_ICONO[nombre]}
    </Svg>
  );
}

/**
 * Dibujo del logo (viewBox 24×24): escudo de trazo + huella sólida.
 * La huella va rellena para que se lea a 16 px (favicon). `src/app/icon.svg` usa los mismos trazos.
 */
export const DIBUJO_LOGO = (
  <>
    <path d="M12 2.5 19.5 5.5v5.8c0 4.8-3.2 8.6-7.5 10.2-4.3-1.6-7.5-5.4-7.5-10.2V5.5z" />
    <g fill="currentColor" stroke="none">
      <path d="M12 12.2c-1.7 0-3.4 1.8-3.4 3.4 0 1 .8 1.7 1.8 1.7.6 0 1-.3 1.6-.3s1 .3 1.6.3c1 0 1.8-.7 1.8-1.7 0-1.6-1.7-3.4-3.4-3.4z" />
      <circle cx="8.4" cy="11.2" r="1.25" />
      <circle cx="10.6" cy="8.7" r="1.3" />
      <circle cx="13.4" cy="8.7" r="1.3" />
      <circle cx="15.6" cy="11.2" r="1.25" />
    </g>
  </>
);

/** Logo: huella dentro de un escudo. `conTexto` añade "VacuPet" a la derecha. */
export function Logo({ conTexto = true, className = "" }: { conTexto?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Svg className="size-7 text-emerald-600" titulo="VacuPet" strokeWidth={2}>
        {DIBUJO_LOGO}
      </Svg>
      {conTexto && <span className="font-bold tracking-tight">VacuPet</span>}
    </span>
  );
}

/**
 * Avatar ilustrado de una raza (viewBox 64×64, A COLOR: rellenos planos + contorno oscuro).
 * Cada forma define su relleno; el <svg> solo fija el contorno común. Va dentro de un círculo del contenedor.
 */
export function AvatarIlustrado({
  avatarId,
  titulo,
  ...props
}: Omit<PropsSvg, "titulo"> & { avatarId: AvatarId; titulo?: string }) {
  const avatar = AVATARES.find((a) => a.id === avatarId);
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke={CONTORNO}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={titulo ?? avatar?.nombre ?? "Avatar"}
      data-avatar={avatarId}
      {...props}
    >
      {DIBUJOS_AVATAR[avatarId]}
    </svg>
  );
}
