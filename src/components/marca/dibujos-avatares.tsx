/**
 * Dibujos de los avatares ilustrados (viewBox 64×64) — Fase 5b: ESTILO A COLOR (flat).
 * Caras de frente, una por raza: rellenos planos de colores naturales + contorno oscuro
 * uniforme (`CONTORNO`, 2 px, extremos redondeados; lo pone el <svg> raíz).
 * Cada forma define su propio `fill`; las manchas internas van sin trazo (`stroke="none"`)
 * y, cuando tocan el borde, se vuelve a trazar el contorno de la cabeza encima.
 *
 * Proporciones comunes (familia): cabeza en x≈14–50 / y≈14–51, ojos en y≈31–34,
 * nariz en y≈38–43. Las piezas (`ojo`, `trufa`, `boca`, `ojoGato`, `naricitaGato`,
 * `bigotes`) son iguales para todas las razas.
 */
import type { ReactNode } from "react";
import type { AvatarId } from "@/lib/marca/avatares";

// ------------------------------------------------------------------ colores comunes
export const CONTORNO = "#3b2f2f";
const OJO = "#2b2222";
const BRILLO = "#ffffff";
const NARIZ = "#2f2626";
const ROSA = "#f2a7a5";
const LENGUA = "#ec8a8c";
const SIN = "none";

// ------------------------------------------------------------------ piezas

/** Ojo: negro con brillo blanco; si se da `iris`, ojo de color con pupila. */
function ojo(cx: number, cy: number, r = 2.6, iris?: string): ReactNode {
  return (
    <>
      {iris ? (
        <>
          <circle cx={cx} cy={cy} r={r} fill={iris} strokeWidth={1.2} />
          <circle cx={cx} cy={cy} r={r * 0.5} fill={OJO} stroke={SIN} />
        </>
      ) : (
        <circle cx={cx} cy={cy} r={r} fill={OJO} stroke={SIN} />
      )}
      <circle cx={cx + r * 0.35} cy={cy - r * 0.38} r={r * 0.32} fill={BRILLO} stroke={SIN} />
    </>
  );
}

/** Par de ojos simétricos respecto a x=32. */
function ojos(y: number, dx: number, r = 2.6, iris?: string): ReactNode {
  return (
    <>
      {ojo(32 - dx, y, r, iris)}
      {ojo(32 + dx, y, r, iris)}
    </>
  );
}

/** Trufa de perro (nariz) con brillo. `a` = media anchura. */
function trufa(y: number, a = 3.2, color = NARIZ): ReactNode {
  const h = a * 1.05;
  return (
    <>
      <path
        d={`M${32 - a} ${y}c0-.8.6-1.2 1.4-1.2h${2 * a - 2.8}c.8 0 1.4.4 1.4 1.2 0 ${h * 0.6}-${a / 2} ${h}-${a} ${h}s-${a}-${h * 0.4}-${a}-${h}z`}
        fill={color}
        strokeWidth={1.4}
      />
      <ellipse cx={32 - a * 0.35} cy={y - 0.2} rx={a * 0.28} ry={0.55} fill={BRILLO} stroke={SIN} opacity={0.7} />
    </>
  );
}

/** Boca de perro en "ω" bajo la trufa; con `lengua` asoma una lengua rosada. */
function boca(y: number, lengua = false, color = CONTORNO): ReactNode {
  return (
    <>
      {lengua && (
        <path
          d={`M29.6 ${y + 2.6}c0 2.6 1 4 2.4 4s2.4-1.4 2.4-4z`}
          fill={LENGUA}
          stroke={color}
          strokeWidth={1.4}
        />
      )}
      <path
        d={`M32 ${y}v2M32 ${y + 2}c-1 1.5-3.5 1.8-4.8.6M32 ${y + 2}c1 1.5 3.5 1.8 4.8.6`}
        stroke={color}
        strokeWidth={1.6}
      />
    </>
  );
}

/** Ojo de gato: iris de color, pupila vertical y brillo. */
function ojoGato(cx: number, cy: number, iris: string, rx = 2.7, ry = 3): ReactNode {
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={iris} strokeWidth={1.2} />
      <ellipse cx={cx} cy={cy} rx={rx * 0.32} ry={ry * 0.78} fill={OJO} stroke={SIN} />
      <circle cx={cx + rx * 0.4} cy={cy - ry * 0.42} r={0.75} fill={BRILLO} stroke={SIN} />
    </>
  );
}

function ojosGato(y: number, dx: number, iris: string, rx?: number, ry?: number): ReactNode {
  return (
    <>
      {ojoGato(32 - dx, y, iris, rx, ry)}
      {ojoGato(32 + dx, y, iris, rx, ry)}
    </>
  );
}

/** Nariz triangular rosada de gato + boca. */
function naricitaGato(y: number, color = ROSA, trazo = CONTORNO): ReactNode {
  return (
    <>
      <path d={`M30 ${y}h4l-2 2.3z`} fill={color} stroke={trazo} strokeWidth={1.2} />
      <path
        d={`M32 ${y + 2.3}v1.2M32 ${y + 3.5}c-.8 1.3-2.9 1.5-3.9.4M32 ${y + 3.5}c.8 1.3 2.9 1.5 3.9.4`}
        stroke={trazo}
        strokeWidth={1.4}
      />
    </>
  );
}

/** Bigotes (trazo fino). */
function bigotes(y: number, color = CONTORNO): ReactNode {
  return (
    <path
      d={`M23 ${y}l-10-2M23 ${y + 2.5}l-10 1.2M41 ${y}l10-2M41 ${y + 2.5}l10 1.2`}
      stroke={color}
      strokeWidth={1.2}
    />
  );
}

/**
 * Contorno festoneado (rizos / melena): arcos hacia afuera entre `n` puntos de una elipse,
 * desde el ángulo `desde` hasta `hasta` (grados, 0 = derecha, sentido horario en pantalla).
 */
function festoneado(cx: number, cy: number, rx: number, ry: number, n: number, desde = 0, hasta = 360): string {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const ang = ((desde + ((hasta - desde) * i) / n) * Math.PI) / 180;
    pts.push([+(cx + rx * Math.cos(ang)).toFixed(2), +(cy + ry * Math.sin(ang)).toFixed(2)]);
  }
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [xa, ya] = pts[i - 1];
    const [xb, yb] = pts[i];
    const r = +(Math.hypot(xb - xa, yb - ya) / 2 + 0.4).toFixed(2);
    d += `A${r} ${r} 0 0 1 ${xb} ${yb}`;
  }
  return d;
}

// ------------------------------------------------------------------ formas base

/** Cabeza de gato (orejas en punta + mejillas). */
const CABEZA_GATO =
  "M15 13.5l8.5 8.3c2.6-.9 5.6-1.4 8.5-1.4s5.9.5 8.5 1.4L49 13.5c2 6 2.3 12 1 17.5 1 2 1.5 4 1.5 6.5 0 8-8.5 13.5-19.5 13.5S12.5 45.5 12.5 37.5c0-2.5.5-4.5 1.5-6.5-1.3-5.5-1-11.5 1-17.5z";
/** Interior de las orejas del gato base. */
const OREJAS_GATO = "M17.3 18.3l1.2 7.7 4.6-3.6zM46.7 18.3l-1.2 7.7-4.6-3.6z";
/** Hocico claro del gato (dos lóbulos). */
const HOCICO_GATO = "M24.5 42.5c0-3 3.3-5 7.5-5s7.5 2 7.5 5-3.3 5.3-7.5 5.3-7.5-2.3-7.5-5.3z";

// ------------------------------------------------------------------ paletas

/** Paleta por raza (fondo de pelo, zonas claras, manchas, ojos). Se documenta en la bitácora. */
export const PALETAS = {
  "perro-mestizo": { pelo: "#b27b4e", claro: "#efd7b8", oscuro: "#7a5236" },
  "perro-labrador": { pelo: "#e4b56d", claro: "#f6e2bb", oscuro: "#c9944b" },
  "perro-beagle": { pelo: "#c9843f", claro: "#fbf6ee", oscuro: "#3f3534", oreja: "#8a5426" },
  "perro-chihuahua": { pelo: "#e6be8a", claro: "#f8e8cf", oreja: ROSA },
  "perro-pastor-aleman": { pelo: "#c98945", claro: "#e9c99a", oscuro: "#3a3130" },
  "perro-husky": { pelo: "#8e98a3", claro: "#f6f5f2", iris: "#5aaee8" },
  "perro-poodle": { pelo: "#eab07a", claro: "#f5cfa2", oscuro: "#d2925a" },
  "perro-bulldog-frances": { pelo: "#ddb07c", claro: "#f1d6b2", oscuro: "#54413a", oreja: ROSA },
  "perro-dalmata": { pelo: "#fbf8f2", oscuro: "#3a3232", claro: "#ffffff" },
  "perro-salchicha": { pelo: "#b4562c", claro: "#d38451", oscuro: "#82391b" },
  "gato-comun": { pelo: "#f0a24e", claro: "#fdf2e2", oscuro: "#c46e22", iris: "#b9cf3e" },
  "gato-siames": { pelo: "#f4e8d2", oscuro: "#5b4336", iris: "#5aa6e6" },
  "gato-persa": { pelo: "#ead7b8", claro: "#fbf1e2", oscuro: "#d8bd94", iris: "#e08a2e" },
  "gato-atigrado": { pelo: "#a19c98", claro: "#f2efea", oscuro: "#5d5856", iris: "#8cc63f" },
  "gato-negro": { pelo: "#3a3435", claro: "#d8d1cb", oscuro: "#6e5358", iris: "#d4dc45" },
  "gato-azul-ruso": { pelo: "#8494a7", claro: "#a9b5c4", oscuro: "#5b6778", iris: "#5dc274" },
} as const satisfies Record<AvatarId, Record<string, string>>;

const P = PALETAS;

// ------------------------------------------------------------------ dibujos

const CAB_MESTIZO = "M19 31c0-9.5 5.8-15 13-15s13 5.5 13 15v5c0 9-5.8 14.5-13 14.5S19 45 19 36z";
const CAB_LABRADOR = "M17 32c0-10.5 6.5-17 15-17s15 6.5 15 17v3c0 10-6.5 16-15 16s-15-6-15-16z";
const CAB_BEAGLE = "M20 30c0-9 5.5-15 12-15s12 6 12 15v6c0 8.5-5.5 14.5-12 14.5S20 44.5 20 36z";
const CAB_PASTOR =
  "M20 31c0-8 5-13.5 12-13.5S44 23 44 31c0 2.5-.6 4.5-1.6 6.5L38.5 46c-1.4 3-3.8 5-6.5 5s-5.1-2-6.5-5l-3.9-8.5C20.6 35.5 20 33.5 20 31z";
const CAB_HUSKY =
  "M16 34c0-10 6.5-16 16-16s16 6 16 16c0 2-.4 4-1 5.5l3 2-4 1 .8 3.2-3.8-.4C40.5 49 36.5 51 32 51s-8.5-2-11-5.7l-3.8.4.8-3.2-4-1 3-2c-.6-1.5-1-3.5-1-5.5z";
const CAB_BULLDOG = "M15 37c0-9.5 7.5-16 17-16s17 6.5 17 16c0 8.5-7.5 13.5-17 13.5S15 45.5 15 37z";
const CAB_DALMATA = "M18 32c0-10 6-16.5 14-16.5s14 6.5 14 16.5v3.5c0 9.5-6 15.5-14 15.5s-14-6-14-15.5z";
const CAB_SALCHICHA = "M23.5 26c0-6 3.5-10 8.5-10s8.5 4 8.5 10v13c0 7-3.5 12-8.5 12s-8.5-5-8.5-12z";
const CAB_SIAMES =
  "M13.5 11.5 24 21c2.5-.8 5.2-1.2 8-1.2s5.5.4 8 1.2l10.5-9.5c1.5 7 1.5 14-.5 20.5-2.5 9-9 17.5-18 17.5s-15.5-8.5-18-17.5c-2-6.5-2-13.5-.5-20.5z";
const CAB_AZUL =
  "M16 9.5 25 21c2.2-.7 4.6-1 7-1s4.8.3 7 1l9-11.5c2.5 7 3 14 1.5 20.5 1 2 1.5 4 1.5 6.5 0 8-8 14.5-19 14.5S13 44.5 13 36.5c0-2.5.5-4.5 1.5-6.5C13 23.5 13.5 16.5 16 9.5z";
const MELENA_PERSA = `${festoneado(32, 35, 20, 17, 14, -62, 242)}L19.5 9.5 28 15c2.6-.9 5.4-.9 8 0l8.5-5.5z`;

export const DIBUJOS_AVATAR: Record<AvatarId, ReactNode> = {
  // Mestizo: marrón, una oreja caída y otra semi-alzada, mancha oscura en un ojo.
  "perro-mestizo": (
    <>
      <path d="M21.5 20.5C17 16 10 17.5 10.5 25c.3 5 2.5 8.5 6 9.5 1.5-4 2-8 5-14z" fill={P["perro-mestizo"].oscuro} />
      <path d="M42.5 20C45 14 49 10.5 52.5 11c2 4.5 1 10-2.5 14.5-2-2.5-4.5-4.5-7.5-5.5z" fill={P["perro-mestizo"].pelo} />
      <path d="M45.5 19c1.5-2.6 3.5-4.6 5.5-5 .8 2.6.4 5.4-1 8-1.2-1.3-2.8-2.4-4.5-3z" fill={P["perro-mestizo"].oscuro} stroke={SIN} />
      <path d={CAB_MESTIZO} fill={P["perro-mestizo"].pelo} />
      <ellipse cx="38.5" cy="30.5" rx="5.2" ry="4.6" fill={P["perro-mestizo"].oscuro} stroke={SIN} />
      <path d="M32 18c-1.6 3-2.2 7-1.6 11h3.2c.6-4 0-8-1.6-11z" fill={P["perro-mestizo"].claro} stroke={SIN} />
      <ellipse cx="32" cy="42" rx="8" ry="6.5" fill={P["perro-mestizo"].claro} />
      {ojos(31.5, 6.5)}
      {trufa(39)}
      {boca(42.4, true)}
    </>
  ),

  // Labrador dorado: cabeza ancha, orejas triangulares pegadas algo más oscuras, hocico crema.
  "perro-labrador": (
    <>
      <path d={CAB_LABRADOR} fill={P["perro-labrador"].pelo} />
      <path d="M20.5 19.5c-5.5.5-9.5 5.5-9 12.5.3 4.5 2.5 7 5.5 7.5.5-6.5 1-13.5 3.5-20z" fill={P["perro-labrador"].oscuro} />
      <path d="M43.5 19.5c5.5.5 9.5 5.5 9 12.5-.3 4.5-2.5 7-5.5 7.5-.5-6.5-1-13.5-3.5-20z" fill={P["perro-labrador"].oscuro} />
      <ellipse cx="32" cy="42.5" rx="9" ry="7" fill={P["perro-labrador"].claro} />
      <path d="M22.8 27c1.6-1.1 3.6-1.1 5.2 0M36 27c1.6-1.1 3.6-1.1 5.2 0" strokeWidth={1.4} />
      {ojos(31.5, 7)}
      {trufa(39.2, 3.6)}
      {boca(43, true)}
    </>
  ),

  // Beagle tricolor: cabeza fuego, capa negra arriba, franja y hocico blancos, orejas largas marrones.
  "perro-beagle": (
    <>
      <path d="M21.5 21.5c-6-.5-10.5 5.5-10.5 14 0 8 2.5 13.5 6.5 13.5 3 0 4.5-4 4.5-10.5z" fill={P["perro-beagle"].oreja} />
      <path d="M42.5 21.5c6-.5 10.5 5.5 10.5 14 0 8-2.5 13.5-6.5 13.5-3 0-4.5-4-4.5-10.5z" fill={P["perro-beagle"].oreja} />
      <path d={CAB_BEAGLE} fill={P["perro-beagle"].pelo} />
      <path d="M21.2 24C22.4 18.5 26.4 15 32 15s9.6 3.5 10.8 9c-3.5-1.3-7.1-1.8-10.8-1.8s-7.3.5-10.8 1.8z" fill={P["perro-beagle"].oscuro} stroke={SIN} />
      <path d="M29.6 22.5c.9 4 .9 8-.6 12.5h6c-1.5-4.5-1.5-8.5-.6-12.5z" fill={P["perro-beagle"].claro} stroke={SIN} />
      <ellipse cx="32" cy="42" rx="8.5" ry="7" fill={P["perro-beagle"].claro} />
      <path d={CAB_BEAGLE} />
      {ojos(31, 6.5)}
      {trufa(38.8)}
      {boca(42.2, true)}
    </>
  ),

  // Chihuahua beige: cabeza de manzana, orejas enormes con interior rosado, ojos grandes.
  "perro-chihuahua": (
    <>
      <path d="M23.5 23.5 9.5 7.5c-2.5 8-1 17 7.5 22.5z" fill={P["perro-chihuahua"].pelo} />
      <path d="M40.5 23.5 54.5 7.5c2.5 8 1 17-7.5 22.5z" fill={P["perro-chihuahua"].pelo} />
      <path d="M20.6 22.6 12 13c-1 5.5 0 10.5 5.5 14.5z" fill={P["perro-chihuahua"].oreja} stroke={SIN} />
      <path d="M43.4 22.6 52 13c1 5.5 0 10.5-5.5 14.5z" fill={P["perro-chihuahua"].oreja} stroke={SIN} />
      <path d="M19 35c0-8.5 5.5-14 13-14s13 5.5 13 14c0 7.5-5.5 13.5-13 13.5S19 42.5 19 35z" fill={P["perro-chihuahua"].pelo} />
      <ellipse cx="32" cy="42.3" rx="6" ry="4.8" fill={P["perro-chihuahua"].claro} />
      <path d="M32 22c-1.2 2.5-1.6 5.5-1.2 8.5h2.4c.4-3 0-6-1.2-8.5z" fill={P["perro-chihuahua"].claro} stroke={SIN} />
      {ojos(33.5, 6.5, 3.3)}
      {trufa(40.6, 2.4)}
      {boca(43.1)}
    </>
  ),

  // Pastor alemán negro y fuego: orejas altas, frente y hocico negros, cara fuego.
  "perro-pastor-aleman": (
    <>
      <path d="M22.5 24.5 21 6.5l10 12z" fill={P["perro-pastor-aleman"].oscuro} />
      <path d="M41.5 24.5 43 6.5l-10 12z" fill={P["perro-pastor-aleman"].oscuro} />
      <path d="M23.3 20.5 22.6 11l5.4 6.5z" fill={P["perro-pastor-aleman"].pelo} stroke={SIN} />
      <path d="M40.7 20.5 41.4 11 36 17.5z" fill={P["perro-pastor-aleman"].pelo} stroke={SIN} />
      <path d={CAB_PASTOR} fill={P["perro-pastor-aleman"].pelo} />
      <path d="M25 19.5c2-1.3 4.5-2 7-2s5 .7 7 2c-1.8 2.8-4 5.8-7 9.5-3-3.7-5.2-6.7-7-9.5z" fill={P["perro-pastor-aleman"].oscuro} stroke={SIN} />
      <path d="M32 33.5c-3.6 0-5.8 3.2-5.8 7.2 0 2 .4 3.8 1 5.6L28 47c1.3 2.6 2.6 4 4 4s2.7-1.4 4-4l.8-.7c.6-1.8 1-3.6 1-5.6 0-4-2.2-7.2-5.8-7.2z" fill={P["perro-pastor-aleman"].oscuro} stroke={SIN} />
      <path d={CAB_PASTOR} />
      <path d="M23.5 29c1.5-1 3-1.2 4.5-.6M40.5 29c-1.5-1-3-1.2-4.5-.6" stroke={P["perro-pastor-aleman"].claro} strokeWidth={1.6} />
      {ojos(32, 6)}
      {trufa(41.5, 3, "#1c1717")}
      {boca(44.8, false, P["perro-pastor-aleman"].claro)}
    </>
  ),

  // Husky gris y blanco: capa gris con pico en la frente, cejas blancas, ojos azules.
  "perro-husky": (
    <>
      <path d="M19.5 25 17.5 8.5l11 10.5z" fill={P["perro-husky"].pelo} />
      <path d="M44.5 25l2-16.5-11 10.5z" fill={P["perro-husky"].pelo} />
      <path d="M20.3 20.5 19.4 13l5.4 5.2z" fill={ROSA} stroke={SIN} />
      <path d="M43.7 20.5l.9-7.5-5.4 5.2z" fill={ROSA} stroke={SIN} />
      <path d={CAB_HUSKY} fill={P["perro-husky"].claro} />
      <path d="M16.6 30C18 22.5 24 18 32 18s14 4.5 15.4 12c-2.8-1.6-6-2.2-8.8-1.2-2.6.9-4.6 2.6-6.6 6.2-2-3.6-4-5.3-6.6-6.2-2.8-1-6-.4-8.8 1.2z" fill={P["perro-husky"].pelo} stroke={SIN} />
      <ellipse cx="25.5" cy="25.8" rx="2.2" ry="1.3" fill={P["perro-husky"].claro} stroke={SIN} />
      <ellipse cx="38.5" cy="25.8" rx="2.2" ry="1.3" fill={P["perro-husky"].claro} stroke={SIN} />
      <path d={CAB_HUSKY} />
      {ojos(33.5, 6.5, 2.9, P["perro-husky"].iris)}
      {trufa(40.5, 3)}
      {boca(43.7, true)}
    </>
  ),

  // Poodle albaricoque: copete y orejas de rizos, cara estrecha más clara.
  "perro-poodle": (
    <>
      <path d={`${festoneado(18.5, 37, 5.5, 11, 6, 90, 290)}z`} fill={P["perro-poodle"].oscuro} />
      <path d={`${festoneado(45.5, 37, 5.5, 11, 6, -110, 90)}z`} fill={P["perro-poodle"].oscuro} />
      <path d={`${festoneado(32, 18.5, 11, 8, 7, 160, 380)}z`} fill={P["perro-poodle"].pelo} />
      <path d="M24 31c0-6 3.5-9.5 8-9.5s8 3.5 8 9.5v6.5c0 7-3.5 12-8 12s-8-5-8-12z" fill={P["perro-poodle"].claro} />
      <path d="M22.7 24.2c3-1.3 6-2 9.3-2s6.3.7 9.3 2" fill={SIN} strokeWidth={1.4} />
      {ojos(33, 3.9, 2.3)}
      {trufa(41.3, 2.4)}
      {boca(43.8)}
    </>
  ),

  // Bulldog francés crema: orejas de murciélago con interior rosado, cara ancha, máscara oscura.
  "perro-bulldog-frances": (
    <>
      <path d="M17.5 30C11.5 25 8 17 9 12c.7-3.6 4-4.8 7.6-3.3 5 2 10 7 12.4 13.3z" fill={P["perro-bulldog-frances"].pelo} />
      <path d="M46.5 30C52.5 25 56 17 55 12c-.7-3.6-4-4.8-7.6-3.3-5 2-10 7-12.4 13.3z" fill={P["perro-bulldog-frances"].pelo} />
      <path d="M17 26.5c-4-4-6-9-5.4-12.6.4-1.8 2-2.4 4-1.6 3.6 1.6 7 5 9 9.5z" fill={P["perro-bulldog-frances"].oreja} stroke={SIN} />
      <path d="M47 26.5c4-4 6-9 5.4-12.6-.4-1.8-2-2.4-4-1.6-3.6 1.6-7 5-9 9.5z" fill={P["perro-bulldog-frances"].oreja} stroke={SIN} />
      <path d={CAB_BULLDOG} fill={P["perro-bulldog-frances"].pelo} />
      <path d="M23.5 38c0-3.3 3.8-5.5 8.5-5.5s8.5 2.2 8.5 5.5c.4 5.3-3 9.5-8.5 9.5s-8.9-4.2-8.5-9.5z" fill={P["perro-bulldog-frances"].oscuro} />
      <path d="M28 29.5c2.6-1.3 5.4-1.3 8 0" strokeWidth={1.4} />
      {ojos(34, 8.5, 2.8)}
      {trufa(37.6, 3.8, "#1c1717")}
      <path d="M32 41.5v1.5M32 43c-1.5 1.5-4.5 1.6-6 0M32 43c1.5 1.5 4.5 1.6 6 0" stroke={P["perro-bulldog-frances"].claro} strokeWidth={1.4} />
    </>
  ),

  // Dálmata blanco con manchas negras; una oreja negra.
  "perro-dalmata": (
    <>
      <path d="M21 19.5c-5 .5-8.5 5-8 11.5.3 4 2 6.5 5 7 .3-6 1-12 3-18.5z" fill={P["perro-dalmata"].oscuro} />
      <path d="M43 19.5c5 .5 8.5 5 8 11.5-.3 4-2 6.5-5 7-.3-6-1-12-3-18.5z" fill={P["perro-dalmata"].pelo} />
      <circle cx="47.6" cy="26" r="1.5" fill={P["perro-dalmata"].oscuro} stroke={SIN} />
      <circle cx="47" cy="32" r="1.1" fill={P["perro-dalmata"].oscuro} stroke={SIN} />
      <path d={CAB_DALMATA} fill={P["perro-dalmata"].pelo} />
      <g fill={P["perro-dalmata"].oscuro} stroke={SIN}>
        <circle cx="27" cy="21.5" r="2" />
        <circle cx="38.5" cy="20.5" r="1.5" />
        <circle cx="34.5" cy="25.5" r="1.2" />
        <circle cx="21.8" cy="27.5" r="1.3" />
        <circle cx="22.3" cy="39.5" r="1.8" />
        <circle cx="42" cy="40.5" r="2" />
        <circle cx="41.5" cy="26.5" r="1.1" />
        <circle cx="37" cy="47.8" r="1.2" />
        <circle cx="26.5" cy="47" r="1" />
      </g>
      {ojos(32, 6.5)}
      {trufa(39.2)}
      {boca(42.6, true)}
    </>
  ),

  // Salchicha marrón rojizo: cabeza estrecha y larga, orejas muy largas más oscuras.
  "perro-salchicha": (
    <>
      <path d="M24.5 20.5c-6-1-10.5 4-11 13-.5 9 1 17.5 5 18.5 3.5 1 5.5-5 5.5-12.5z" fill={P["perro-salchicha"].oscuro} />
      <path d="M39.5 20.5c6-1 10.5 4 11 13 .5 9-1 17.5-5 18.5-3.5 1-5.5-5-5.5-12.5z" fill={P["perro-salchicha"].oscuro} />
      <path d={CAB_SALCHICHA} fill={P["perro-salchicha"].pelo} />
      <path d="M26 41.5c0-3.5 2.6-5.5 6-5.5s6 2 6 5.5c0 4.5-2.5 9.5-6 9.5s-6-5-6-9.5z" fill={P["perro-salchicha"].claro} stroke={SIN} />
      <path d={CAB_SALCHICHA} />
      <path d="M26 25.3c1.4-.9 3-.9 4.2 0M33.8 25.3c1.2-.9 2.8-.9 4.2 0" strokeWidth={1.4} />
      {ojos(29, 4.6, 2.3)}
      {trufa(42.5, 2.8)}
      {boca(45.4)}
    </>
  ),

  // Gato común naranja atigrado: rayas en la frente y mejillas, hocico blanco, ojos verde-amarillo.
  "gato-comun": (
    <>
      <path d={CABEZA_GATO} fill={P["gato-comun"].pelo} />
      <path d={OREJAS_GATO} fill={ROSA} stroke={SIN} />
      <path d="M28 22.3v4.2M32 21v5M36 22.3v4.2M13.6 33h4.6M13.3 37h4M50.4 33h-4.6M50.7 37h-4" stroke={P["gato-comun"].oscuro} strokeWidth={2} />
      <path d={HOCICO_GATO} fill={P["gato-comun"].claro} stroke={SIN} />
      {ojosGato(33, 7, P["gato-comun"].iris)}
      {naricitaGato(39.3)}
      {bigotes(41.5)}
    </>
  ),

  // Siamés crema: máscara marrón oscura, orejas oscuras, ojos azules.
  "gato-siames": (
    <>
      <path d={CAB_SIAMES} fill={P["gato-siames"].pelo} />
      <path d="M14.3 13.3 23 21.2c-3 1.4-5.4 3.2-7.4 5.4-1.3-4.2-1.7-8.6-1.3-13.3zM49.7 13.3 41 21.2c3 1.4 5.4 3.2 7.4 5.4 1.3-4.2 1.7-8.6 1.3-13.3z" fill={P["gato-siames"].oscuro} stroke={SIN} />
      <path d="M32 27c-4.5 0-9.5 2-12 5.5 1 7 5.5 14.5 12 14.5s11-7.5 12-14.5C41.5 29 36.5 27 32 27z" fill={P["gato-siames"].oscuro} stroke={SIN} />
      <path d={CAB_SIAMES} />
      {ojosGato(33.5, 6.4, P["gato-siames"].iris, 2.6, 2.8)}
      {naricitaGato(39.5, "#8a6a5c", P["gato-siames"].pelo)}
      {bigotes(41.5, "#b9a594")}
    </>
  ),

  // Persa crema: melena esponjosa festoneada, cara chata más clara, ojos cobre.
  "gato-persa": (
    <>
      <path d={MELENA_PERSA} fill={P["gato-persa"].oscuro} />
      <path d="M21 17.5 20.6 12.3l4.6 3z M43 17.5l.4-5.2-4.6 3z" fill={ROSA} stroke={SIN} />
      <ellipse cx="32" cy="36.5" rx="14" ry="11.5" fill={P["gato-persa"].claro} stroke={SIN} />
      <path d="M27 21.5c1.5 1 3.2 1.5 5 1.5s3.5-.5 5-1.5" stroke={P["gato-persa"].pelo} strokeWidth={1.6} />
      {ojosGato(33, 7.8, P["gato-persa"].iris, 3, 3)}
      {naricitaGato(36.8)}
      {bigotes(39)}
    </>
  ),

  // Atigrado gris: "M" en la frente, rayas oscuras, hocico blanco, ojos verdes.
  "gato-atigrado": (
    <>
      <path d={CABEZA_GATO} fill={P["gato-atigrado"].pelo} />
      <path d={OREJAS_GATO} fill={ROSA} stroke={SIN} />
      <path d="M25.5 28.5l1.5-5.5 5 3.5 5-3.5 1.5 5.5M13.6 32.5h5M13.2 36.5h4.5M50.4 32.5h-5M50.8 36.5h-4.5M20.5 25.5l2.5 2M43.5 25.5l-2.5 2" stroke={P["gato-atigrado"].oscuro} strokeWidth={2} />
      <path d={HOCICO_GATO} fill={P["gato-atigrado"].claro} stroke={SIN} />
      {ojosGato(33.5, 7, P["gato-atigrado"].iris)}
      {naricitaGato(39.5)}
      {bigotes(41.5)}
    </>
  ),

  // Negro: pelo negro suave, ojos grandes amarillo verdoso, bigotes claros.
  "gato-negro": (
    <>
      <path d={CABEZA_GATO} fill={P["gato-negro"].pelo} />
      <path d={OREJAS_GATO} fill={P["gato-negro"].oscuro} stroke={SIN} />
      <path d="M28.5 24.5l1-2.5 1.2 2.4 1.3-2.6 1.3 2.6 1.2-2.4 1 2.5" stroke={P["gato-negro"].claro} strokeWidth={1.2} />
      {ojosGato(33, 7.5, P["gato-negro"].iris, 3.6, 3.8)}
      {naricitaGato(40, "#c98990", P["gato-negro"].claro)}
      {bigotes(42, P["gato-negro"].claro)}
    </>
  ),

  // Azul ruso: gris azulado, orejas altas, ojos verdes almendrados y "sonrisa".
  "gato-azul-ruso": (
    <>
      <path d={CAB_AZUL} fill={P["gato-azul-ruso"].pelo} />
      <path d="M18 14.5l1.3 9 4.2-2.8zM46 14.5l-1.3 9-4.2-2.8z" fill="#c9a8b2" stroke={SIN} />
      <path d={HOCICO_GATO} fill={P["gato-azul-ruso"].claro} stroke={SIN} />
      <path d="M20.3 33c2.2-3 7.2-3 9.4 0-2.2 3-7.2 3-9.4 0zM34.3 33c2.2-3 7.2-3 9.4 0-2.2 3-7.2 3-9.4 0z" fill={P["gato-azul-ruso"].iris} strokeWidth={1.2} />
      <ellipse cx="25" cy="33" rx=".9" ry="2" fill={OJO} stroke={SIN} />
      <ellipse cx="39" cy="33" rx=".9" ry="2" fill={OJO} stroke={SIN} />
      <circle cx="26" cy="32" r=".6" fill={BRILLO} stroke={SIN} />
      <circle cx="40" cy="32" r=".6" fill={BRILLO} stroke={SIN} />
      <path d="M30 39.5h4l-2 2.3z" fill={P["gato-azul-ruso"].oscuro} strokeWidth={1.2} />
      <path d="M32 41.8v1.2M32 43c-.8 1.6-3.4 2-4.6.4M32 43c.8 1.6 3.4 2 4.6.4M26.8 43.6l-.6-1M37.2 43.6l.6-1" strokeWidth={1.4} />
      {bigotes(41.5)}
    </>
  ),
};
