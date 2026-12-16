/**
 * Ilustraciones de la sección "Cuidado" (viewBox 120×96).
 * Mismo estilo que los avatares (src/components/marca/dibujos-avatares.tsx):
 * rellenos planos + contorno oscuro uniforme (`CONTORNO`, extremos redondeados),
 * que pone el <svg> raíz. Cada forma define su `fill`. Sin imágenes externas ni emojis.
 * Componente de servidor puro (se usa también desde componentes cliente).
 */
import type { ReactNode, SVGProps } from "react";
import { CONTORNO } from "@/components/marca/dibujos-avatares";
import type { IlustracionId } from "@/lib/cuidado/tipos";

// ------------------------------------------------------------------ paleta
const BLANCO = "#ffffff";
const CREMA = "#fff4df";
const ROSA = "#f4a3b4";
const LILA = "#c3b1ef";
const MORADO = "#8a63d2";
const AZUL = "#86b9f2";
const AZUL_CLARO = "#d4e8ff";
const MENTA = "#8bd9bb";
const AMARILLO = "#ffd36b";
const NARANJA = "#f7a660";
const MARRON = "#b9825a";
const ARENA = "#ecd3a4";
const GRIS = "#d3d8df";
const GRIS_OSC = "#8b93a1";
const ROJO = "#ee7a74";
const VERDE_PELOTA = "#cfe36a";
const SIN = "none";

/** Hueso: dos pares de círculos + barra (se tapa la unión y se vuelven a trazar los bordes). */
function hueso(x: number, y: number, largo: number, alto = 7, color = CREMA): ReactNode {
  const r = alto * 0.62;
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={color} />
      <circle cx={x} cy={y + alto} r={r} fill={color} />
      <circle cx={x + largo} cy={y} r={r} fill={color} />
      <circle cx={x + largo} cy={y + alto} r={r} fill={color} />
      <rect x={x} y={y - 0.5} width={largo} height={alto + 1} fill={color} stroke={SIN} />
      <path d={`M${x + r * 0.7} ${y - alto / 2 + 0.6}H${x + largo - r * 0.7}M${x + r * 0.7} ${y + alto * 1.5 - 0.6}H${x + largo - r * 0.7}`} />
    </>
  );
}

/** Huella: almohadilla + 4 dedos. */
function huella(cx: number, cy: number, e = 1, color = ROSA): ReactNode {
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={10 * e} ry={8 * e} fill={color} />
      <circle cx={cx - 11 * e} cy={cy - 10 * e} r={4.4 * e} fill={color} />
      <circle cx={cx - 4 * e} cy={cy - 16 * e} r={4.4 * e} fill={color} />
      <circle cx={cx + 4 * e} cy={cy - 16 * e} r={4.4 * e} fill={color} />
      <circle cx={cx + 11 * e} cy={cy - 10 * e} r={4.4 * e} fill={color} />
    </>
  );
}

/** Destello de 4 puntas. */
function destello(cx: number, cy: number, r = 5, color = AMARILLO): ReactNode {
  const k = r * 0.3;
  return (
    <path
      d={`M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`}
      fill={color}
      strokeWidth={1.5}
    />
  );
}

const DIBUJOS: Record<IlustracionId, ReactNode> = {
  // Destacada de aseo: champú, secador, tijeras, cepillo y hueso.
  utensilios: (
    <>
      {/* champú */}
      <rect x={20} y={22} width={12} height={10} rx={2} fill={BLANCO} />
      <path d="M26 22v-6h7" fill={SIN} />
      <rect x={12} y={31} width={28} height={55} rx={7} fill={AZUL} />
      <rect x={17} y={46} width={18} height={20} rx={4} fill={BLANCO} />
      {huella(26, 60, 0.38, AZUL)}
      <circle cx={44} cy={20} r={3} fill={AZUL_CLARO} />
      <circle cx={48} cy={12} r={2} fill={AZUL_CLARO} />
      {/* secador */}
      <rect x={63} y={36} width={10} height={24} rx={4} fill={MORADO} />
      <rect x={44} y={22} width={18} height={14} rx={3} fill={MORADO} />
      <circle cx={68} cy={29} r={14} fill={LILA} />
      <circle cx={68} cy={29} r={6} fill={BLANCO} />
      {/* tijeras */}
      <path d="M97 30L112 8M103 32L114 13" strokeWidth={2.5} />
      <circle cx={92} cy={35} r={5.5} fill={ROSA} />
      <circle cx={104} cy={39} r={5.5} fill={ROSA} />
      {/* cepillo */}
      <rect x={76} y={70} width={28} height={8} rx={4} fill={MARRON} />
      <rect x={46} y={66} width={32} height={15} rx={6} fill={NARANJA} />
      <path d="M51 81v6M57 81v6M63 81v6M69 81v6M75 81v6" strokeWidth={1.8} />
      {/* hueso */}
      {hueso(92, 50, 16, 6)}
    </>
  ),

  esenciales: (
    <>
      <rect x={32} y={22} width={14} height={30} rx={4} fill={ROSA} />
      <rect x={35} y={14} width={8} height={9} rx={2} fill={BLANCO} />
      <rect x={54} y={14} width={10} height={38} rx={3} fill={AMARILLO} />
      <path d="M64 20h5M64 26h5M64 32h5M64 38h5" strokeWidth={1.8} />
      <rect x={78} y={20} width={7} height={32} rx={3.5} fill={MENTA} />
      <rect x={76} y={10} width={11} height={12} rx={3} fill={BLANCO} />
      <path d="M79 13v6M83 13v6" strokeWidth={1.5} />
      <rect x={20} y={46} width={80} height={40} rx={9} fill={AZUL} />
      <path d="M20 58h80" />
      <rect x={50} y={64} width={20} height={14} rx={4} fill={BLANCO} />
      <path d="M60 67v8M56 71h8" strokeWidth={2.2} stroke={ROJO} />
    </>
  ),

  checklist: (
    <>
      <rect x={30} y={14} width={60} height={76} rx={7} fill={CREMA} />
      <rect x={46} y={8} width={28} height={12} rx={4} fill={GRIS_OSC} />
      <rect x={38} y={30} width={12} height={12} rx={3} fill={MENTA} />
      <path d="M41 36l2.5 2.5 4.5-5" strokeWidth={2} />
      <path d="M56 36h24" />
      <rect x={38} y={50} width={12} height={12} rx={3} fill={MENTA} />
      <path d="M41 56l2.5 2.5 4.5-5" strokeWidth={2} />
      <path d="M56 56h18" />
      <rect x={38} y={70} width={12} height={12} rx={3} fill={BLANCO} />
      <path d="M56 76h22" />
      {destello(98, 24, 6)}
    </>
  ),

  bano: (
    <>
      <circle cx={36} cy={42} r={10} fill={AZUL_CLARO} />
      <circle cx={52} cy={36} r={12} fill={AZUL_CLARO} />
      <circle cx={70} cy={40} r={10} fill={AZUL_CLARO} />
      <circle cx={86} cy={22} r={5} fill={AZUL_CLARO} />
      <circle cx={96} cy={12} r={3} fill={AZUL_CLARO} />
      {/* patito */}
      <circle cx={86} cy={36} r={6} fill={AMARILLO} />
      <path d="M80 46c0-5 4-7 8-6 4 1 8 0 10-3 1 7-4 12-10 12h-5c-2 0-3-1-3-3z" fill={AMARILLO} />
      <path d="M91 35l5 1.5-5 1.5z" fill={NARANJA} strokeWidth={1.4} />
      <circle cx={87.5} cy={34.5} r={1} fill={CONTORNO} stroke={SIN} />
      {/* tina */}
      <rect x={14} y={46} width={92} height={30} rx={12} fill={BLANCO} />
      <path d="M14 54h92" />
      <path d="M30 76l-4 10M90 76l4 10" strokeWidth={3} />
      <rect x={16} y={56} width={88} height={6} fill={AZUL_CLARO} stroke={SIN} opacity={0.8} />
    </>
  ),

  unas: (
    <>
      {huella(46, 62, 1.6)}
      <path d="M28.4 38l-2-6 5.2 3.5M39.6 28.4l-.6-6.8 4.8 4.8M52.4 28.4l2.6-6.4 1.2 6.4M63.6 38l4.6-4.8-.6 6.4" fill={BLANCO} strokeWidth={1.6} />
      {/* cortaúñas */}
      <g transform="rotate(-30 92 64)">
        <rect x={80} y={56} width={30} height={7} rx={3.5} fill={NARANJA} />
        <rect x={80} y={66} width={30} height={7} rx={3.5} fill={NARANJA} />
        <path d="M80 59.5c-6 0-8 3-8 5s2 5 8 5" fill={GRIS} />
        <circle cx={84} cy={64.5} r={2.4} fill={GRIS_OSC} />
      </g>
    </>
  ),

  oidos: (
    <>
      <path d="M30 16C12 28 12 68 32 84c16 10 26-10 22-32C50 32 44 10 30 16z" fill={MARRON} />
      <path d="M33 32c-8 10-8 32 2 42 8 5 13-8 11-22-2-12-7-24-13-20z" fill={ROSA} stroke={SIN} />
      <rect x={72} y={42} width={28} height={42} rx={7} fill={MENTA} />
      <rect x={79} y={32} width={14} height={11} rx={2} fill={BLANCO} />
      <path d="M83 32l3-12 3 12z" fill={BLANCO} />
      <rect x={77} y={54} width={18} height={18} rx={4} fill={BLANCO} />
      <path d="M86 58v10M81 63h10" stroke={MENTA} strokeWidth={2.4} />
      <path d="M66 22c0 3-2 5-4 5s-4-2-4-5 4-8 4-8 4 5 4 8z" fill={AZUL} strokeWidth={1.6} />
    </>
  ),

  dental: (
    <>
      <path
        d="M36 22c-10 0-14 10-10 22 3 10 4 24 8 34 2 6 8 4 9-4 1-8 3-14 9-14s8 6 9 14c1 8 7 10 9 4 4-10 5-24 8-34 4-12 0-22-10-22-6 0-10 4-16 4s-10-4-16-4z"
        fill={BLANCO}
      />
      <path d="M38 32c-3 2-4 6-3 10" strokeWidth={1.8} opacity={0.5} />
      {destello(24, 22, 6)}
      {destello(80, 70, 4.5)}
      <g transform="translate(-10 4) rotate(30 98 50)">
        <rect x={94} y={34} width={9} height={52} rx={4.5} fill={LILA} />
        <rect x={92} y={14} width={13} height={22} rx={4} fill={BLANCO} />
        <path d="M95 18h7M95 23h7M95 28h7" stroke={AZUL} strokeWidth={2.2} />
      </g>
    </>
  ),

  pelo: (
    <>
      <g transform="rotate(-25 46 46)">
        <rect x={40} y={56} width={12} height={34} rx={6} fill={MARRON} />
        <ellipse cx={46} cy={38} rx={22} ry={20} fill={ROSA} />
        <ellipse cx={46} cy={38} rx={16} ry={14} fill={BLANCO} />
        {[34, 42, 50, 58].flatMap((x) =>
          [30, 38, 46].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} fill={CONTORNO} stroke={SIN} />),
        )}
      </g>
      <rect x={82} y={18} width={12} height={62} rx={4} fill={AMARILLO} />
      <path d="M94 24h9M94 30h9M94 36h9M94 42h9M94 48h9M94 54h9M94 60h9M94 66h9M94 72h9" strokeWidth={1.8} />
      <path d="M18 84c4-6 8-8 14-6 3-5 9-6 13-2" fill={SIN} stroke={MARRON} strokeWidth={3} />
    </>
  ),

  ojos: (
    <>
      <path d="M10 38Q42 10 74 38Q42 66 10 38Z" fill={BLANCO} />
      <circle cx={42} cy={38} r={12} fill={MARRON} />
      <circle cx={42} cy={38} r={5.5} fill={CONTORNO} stroke={SIN} />
      <circle cx={46} cy={34} r={2.4} fill={BLANCO} stroke={SIN} />
      <path d="M14 24l4 4M28 16l2 5M56 16l-2 5M70 24l-4 4" />
      {huella(92, 72, 0.95)}
      {destello(100, 26, 5, AZUL_CLARO)}
    </>
  ),

  arenero: (
    <>
      <path d="M22 50c6-8 12-4 18-8s14 2 20-2 12 4 18 0 14 2 20 10z" fill={ARENA} />
      <path d="M14 50h92l-8 34H22z" fill={MENTA} />
      <path d="M16 58h88" />
      {huella(60, 74, 0.5, BLANCO)}
      <g transform="rotate(25 94 30)">
        <rect x={90} y={2} width={8} height={24} rx={4} fill={NARANJA} />
        <rect x={82} y={24} width={24} height={20} rx={4} fill={NARANJA} />
        <path d="M88 30v8M94 30v8M100 30v8" strokeWidth={1.8} />
      </g>
    </>
  ),

  bolaPelo: (
    <>
      <circle cx={54} cy={52} r={26} fill={ARENA} />
      <path d="M36 44c6-6 14-8 22-4M34 56c8-4 18-4 26 2M42 68c6-4 14-4 22 0M62 34c6 2 10 6 12 12" fill={SIN} strokeWidth={1.8} />
      <path d="M78 58c6 2 10 6 12 12M76 48c8-2 14 0 18 4M30 36c-4-4-8-4-12-2" fill={SIN} strokeWidth={2} />
      {destello(96, 24, 5)}
      {destello(20, 74, 4, ROSA)}
    </>
  ),

  revision: (
    <>
      <path d="M38 14v18c0 14 8 22 18 22s18-8 18-22V14" fill={SIN} stroke={CONTORNO} strokeWidth={7} />
      <path d="M38 14v18c0 14 8 22 18 22s18-8 18-22V14" fill={SIN} stroke={MORADO} strokeWidth={3.5} />
      <path d="M56 54v12c0 10 8 16 18 16h4" fill={SIN} stroke={CONTORNO} strokeWidth={7} />
      <path d="M56 54v12c0 10 8 16 18 16h4" fill={SIN} stroke={MORADO} strokeWidth={3.5} />
      <circle cx={38} cy={12} r={4} fill={GRIS_OSC} />
      <circle cx={74} cy={12} r={4} fill={GRIS_OSC} />
      <circle cx={88} cy={82} r={11} fill={GRIS} />
      <circle cx={88} cy={82} r={5} fill={BLANCO} />
      <path d="M22 60c-6-6-12 0-8 6l8 8 8-8c4-6-2-12-8-6z" fill={ROSA} />
      {destello(98, 30, 5)}
    </>
  ),

  parasitos: (
    <>
      <path d="M54 10l32 12v24c0 22-14 34-32 40-18-6-32-18-32-40V22z" fill={MENTA} />
      <path d="M40 46l10 10 18-20" fill={SIN} stroke={BLANCO} strokeWidth={6} />
      <circle cx={92} cy={66} r={12} fill={AZUL_CLARO} />
      <path d="M100 75l10 10" strokeWidth={5} />
      <path d="M100 75l10 10" stroke={GRIS_OSC} strokeWidth={2.5} />
      <circle cx={92} cy={66} r={2.6} fill={CONTORNO} stroke={SIN} />
    </>
  ),

  peso: (
    <>
      {hueso(46, 36, 28, 8)}
      <rect x={14} y={50} width={92} height={9} rx={4.5} fill={GRIS_OSC} />
      <rect x={22} y={58} width={76} height={26} rx={9} fill={AZUL} />
      <circle cx={60} cy={71} r={9} fill={BLANCO} />
      <path d="M60 71l4-5" strokeWidth={1.8} />
      <path d="M28 84v4M92 84v4" strokeWidth={3} />
    </>
  ),

  alerta: (
    <>
      <path d="M60 12L102 84H18Z" fill={AMARILLO} strokeLinejoin="round" strokeWidth={3} />
      <rect x={56} y={36} width={8} height={28} rx={4} fill={CONTORNO} stroke={SIN} />
      <circle cx={60} cy={73} r={4.5} fill={CONTORNO} stroke={SIN} />
      {destello(102, 26, 5, ROSA)}
    </>
  ),

  rutina: (
    <>
      <path d="M96 8v6M96 34v6M80 24h6M106 24h6M85 13l4 4M103 31l4 4M85 35l4-4M103 17l4-4" strokeWidth={2.2} />
      <circle cx={96} cy={24} r={8} fill={AMARILLO} />
      <circle cx={54} cy={54} r={30} fill={NARANJA} />
      <circle cx={54} cy={54} r={23} fill={BLANCO} />
      <path d="M54 35v4M54 69v4M35 54h4M69 54h4" strokeWidth={1.8} />
      <path d="M54 54V42M54 54l9 6" strokeWidth={2.6} />
      <circle cx={54} cy={54} r={2.4} fill={CONTORNO} stroke={SIN} />
    </>
  ),

  paseo: (
    <>
      <path d="M26 20c10 20 30 10 36 30s16 20 24 18" fill={SIN} strokeWidth={7} />
      <path d="M26 20c10 20 30 10 36 30s16 20 24 18" fill={SIN} stroke={ROJO} strokeWidth={3.5} />
      <ellipse cx={22} cy={16} rx={10} ry={8} fill={SIN} strokeWidth={7} />
      <ellipse cx={22} cy={16} rx={10} ry={8} fill={SIN} stroke={ROJO} strokeWidth={3.5} />
      <ellipse cx={90} cy={70} rx={18} ry={10} fill={SIN} strokeWidth={8} />
      <ellipse cx={90} cy={70} rx={18} ry={10} fill={SIN} stroke={LILA} strokeWidth={4.5} />
      <circle cx={90} cy={84} r={6} fill={AMARILLO} />
      {huella(30, 74, 0.6, ARENA)}
    </>
  ),

  juego: (
    <>
      <circle cx={42} cy={58} r={22} fill={VERDE_PELOTA} />
      <path d="M24 46c10 4 14 14 10 30M50 37c-4 12 2 24 14 28" fill={SIN} stroke={BLANCO} strokeWidth={3} />
      <path d="M70 90L98 24" strokeWidth={3} />
      <ellipse cx={100} cy={16} rx={5} ry={12} fill={ROSA} transform="rotate(25 100 16)" />
      <ellipse cx={108} cy={24} rx={4} ry={10} fill={LILA} transform="rotate(60 108 24)" />
      <ellipse cx={92} cy={20} rx={4} ry={10} fill={AMARILLO} transform="rotate(-15 92 20)" />
    </>
  ),

  comida: (
    <>
      {[
        [40, 50], [48, 44], [56, 48], [64, 42], [72, 48], [80, 50], [52, 38], [62, 34], [70, 40], [46, 52], [60, 52], [74, 54],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={4.6} fill={MARRON} strokeWidth={1.6} />
      ))}
      <path d="M18 56h84l-8 24c-1 3-4 5-7 5H33c-3 0-6-2-7-5z" fill={ROJO} />
      <path d="M22 64h76" stroke={BLANCO} strokeWidth={2} opacity={0.7} />
      {hueso(46, 70, 26, 5, BLANCO)}
    </>
  ),

  descanso: (
    <>
      <ellipse cx={60} cy={68} rx={46} ry={18} fill={LILA} />
      <ellipse cx={60} cy={63} rx={33} ry={10} fill={CREMA} />
      <path d="M40 60c6-6 14-4 18 0 4-6 14-6 18 2" fill={SIN} strokeWidth={1.8} />
      <path d="M30 14a12 12 0 1 0 14 16 10 10 0 0 1-14-16z" fill={AMARILLO} />
      <path d="M76 14h10L76 26h10M92 30h7l-7 8h7" fill={SIN} strokeWidth={2.2} />
    </>
  ),

  rascador: (
    <>
      <rect x={50} y={26} width={22} height={56} fill={ARENA} />
      <path d="M50 34l22 6M50 44l22 6M50 54l22 6M50 64l22 6M50 74l22 6" strokeWidth={1.6} />
      <rect x={34} y={16} width={54} height={11} rx={4} fill={LILA} />
      <rect x={22} y={80} width={78} height={10} rx={4} fill={MARRON} />
      <path d="M82 27v18" strokeWidth={1.8} />
      <circle cx={82} cy={50} r={5.5} fill={ROSA} />
      {destello(24, 40, 5)}
    </>
  ),
};

type Props = Omit<SVGProps<SVGSVGElement>, "children"> & {
  ilustracion: IlustracionId;
  /** Texto accesible; si se omite, la ilustración es decorativa. */
  titulo?: string;
};

/** Ilustración plana a color (120×96). Tamaño con className. */
export function IlustracionCuidado({ ilustracion, titulo, ...props }: Props) {
  return (
    <svg
      viewBox="0 0 120 96"
      fill={SIN}
      stroke={CONTORNO}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      data-ilustracion={ilustracion}
      {...props}
    >
      {titulo && <title>{titulo}</title>}
      {DIBUJOS[ilustracion]}
    </svg>
  );
}
