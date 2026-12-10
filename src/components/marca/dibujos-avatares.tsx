/**
 * Dibujos de los avatares ilustrados (viewBox 64×64). Caras de frente, una por raza,
 * en estilo lineal: el <svg> contenedor pone stroke="currentColor", fill="none" y grosor 2.
 * Solo los ojos y la nariz son pequeños rellenos con `currentColor`.
 *
 * Proporciones comunes (para que se vean como familia):
 *  - la cabeza ocupa aprox. x 14–50, y 14–51; ojos en y≈30–35; nariz en y≈38–43.
 *  - lo que distingue a cada raza son las orejas, el contorno, las manchas y el pelo.
 */
import type { ReactNode } from "react";
import type { AvatarId } from "@/lib/marca/avatares";

// ------------------------------------------------------------------ piezas

/** Dos ojos rellenos (puntos) simétricos respecto a x=32. */
function ojos(y: number, dx: number, r = 2.3): ReactNode {
  return (
    <>
      <circle cx={32 - dx} cy={y} r={r} fill="currentColor" stroke="none" />
      <circle cx={32 + dx} cy={y} r={r} fill="currentColor" stroke="none" />
    </>
  );
}

/** Ojos de gato: elipses verticales rellenas. */
function ojosGato(y: number, dx: number, rx = 2, ry = 2.6): ReactNode {
  return (
    <>
      <ellipse cx={32 - dx} cy={y} rx={rx} ry={ry} fill="currentColor" stroke="none" />
      <ellipse cx={32 + dx} cy={y} rx={rx} ry={ry} fill="currentColor" stroke="none" />
    </>
  );
}

/** Nariz de perro (trufa) con boca en "ω" debajo. `a` = media anchura de la trufa. */
function hocicoPerro(y: number, a = 3.2, conBoca = true): ReactNode {
  const alto = a * 1.05;
  return (
    <>
      <path
        d={`M${32 - a} ${y}h${2 * a}c0 ${alto * 0.65}-${a / 2} ${alto}-${a} ${alto}s-${a}-${alto * 0.35}-${a}-${alto}z`}
        fill="currentColor"
      />
      {conBoca && (
        <path
          d={`M32 ${y + alto}v2M32 ${y + alto + 2}c-1 1.5-3.5 1.8-4.8.6M32 ${y + alto + 2}c1 1.5 3.5 1.8 4.8.6`}
        />
      )}
    </>
  );
}

/** Nariz triangular de gato + boca + bigotes. */
function hocicoGato(y: number, bigotes = true): ReactNode {
  return (
    <>
      <path d={`M30.2 ${y}h3.6L32 ${y + 2.2}z`} fill="currentColor" />
      <path
        d={`M32 ${y + 2.2}v1.3M32 ${y + 3.5}c-.8 1.3-2.9 1.5-3.9.4M32 ${y + 3.5}c.8 1.3 2.9 1.5 3.9.4`}
      />
      {bigotes && (
        <path
          d={`M22.5 ${y + 1.5}l-10-2M22.5 ${y + 4}l-10 1.2M41.5 ${y + 1.5}l10-2M41.5 ${y + 4}l10 1.2`}
        />
      )}
    </>
  );
}

/**
 * Contorno festoneado (pelo rizado / melena): arcos hacia afuera entre `n` puntos
 * de una elipse, desde el ángulo `desde` hasta `hasta` (grados, 0 = derecha, sentido horario).
 */
function festoneado(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n: number,
  desde = 0,
  hasta = 360,
): string {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const ang = ((desde + ((hasta - desde) * i) / n) * Math.PI) / 180;
    pts.push([+(cx + rx * Math.cos(ang)).toFixed(2), +(cy + ry * Math.sin(ang)).toFixed(2)]);
  }
  const [x0, y0] = pts[0];
  let d = `M${x0} ${y0}`;
  for (let i = 1; i < pts.length; i++) {
    const [xa, ya] = pts[i - 1];
    const [xb, yb] = pts[i];
    const r = +(Math.hypot(xb - xa, yb - ya) / 2 + 0.4).toFixed(2);
    d += `A${r} ${r} 0 0 1 ${xb} ${yb}`;
  }
  return d;
}

/** Cabeza de gato base (orejas en punta + mejillas). */
const CABEZA_GATO =
  "M15 13.5l8.5 8.3c2.6-.9 5.6-1.4 8.5-1.4s5.9.5 8.5 1.4L49 13.5c2 6 2.3 12 1 17.5 1 2 1.5 4 1.5 6.5 0 8-8.5 13.5-19.5 13.5S12.5 45.5 12.5 37.5c0-2.5.5-4.5 1.5-6.5-1.3-5.5-1-11.5 1-17.5z";
const OREJAS_INTERNAS_GATO = "M18.3 19.5l.8 6.5M45.7 19.5l-.8 6.5";

// ------------------------------------------------------------------ dibujos

export const DIBUJOS_AVATAR: Record<AvatarId, ReactNode> = {
  // Mestizo: orejas distintas (una caída, otra semi-alzada) y mancha en un ojo.
  "perro-mestizo": (
    <>
      <path d="M19 31c0-9.5 5.8-15 13-15s13 5.5 13 15v5c0 9-5.8 14.5-13 14.5S19 45 19 36z" />
      <path d="M21.5 20.5C17 16 10 17.5 10.5 25c.3 5 2.5 8.5 6 9.5 1.5-4 2-8 5-14z" />
      <path d="M42.5 20C45 14 49 10.5 52.5 11c2 4.5 1 10-2.5 14.5-2-2.5-4.5-4.5-7.5-5.5z" />
      <path d="M33.5 28.5c1.5-3.5 6.5-4 8.5-1 1.8 2.6 1 6.5-2.5 7.5" />
      <path d="M25 42c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6" />
      {ojos(31.5, 6.5)}
      {hocicoPerro(38.5)}
    </>
  ),

  // Labrador: cabeza ancha, orejas triangulares pegadas, hocico ancho y cejas.
  "perro-labrador": (
    <>
      <path d="M17 32c0-10.5 6.5-17 15-17s15 6.5 15 17v3c0 10-6.5 16-15 16s-15-6-15-16z" />
      <path d="M20.5 19.5c-5.5.5-9.5 5.5-9 12.5.3 4.5 2.5 7 5.5 7.5.5-6.5 1-13.5 3.5-20z" />
      <path d="M43.5 19.5c5.5.5 9.5 5.5 9 12.5-.3 4.5-2.5 7-5.5 7.5-.5-6.5-1-13.5-3.5-20z" />
      <path d="M22.5 27c1.6-1.2 3.8-1.2 5.4 0M36.1 27c1.6-1.2 3.8-1.2 5.4 0" />
      <path d="M23.5 44.5c-.8-5 3-8.5 8.5-8.5s9.3 3.5 8.5 8.5" />
      {ojos(31.5, 7)}
      {hocicoPerro(39, 3.6)}
    </>
  ),

  // Beagle: orejas largas y redondeadas + franja blanca (líneas) en el centro.
  "perro-beagle": (
    <>
      <path d="M20 30c0-9 5.5-15 12-15s12 6 12 15v6c0 8.5-5.5 14.5-12 14.5S20 44.5 20 36z" />
      <path d="M21.5 21.5c-6-.5-10.5 5.5-10.5 14 0 8 2.5 13.5 6.5 13.5 3 0 4.5-4 4.5-10.5" />
      <path d="M42.5 21.5c6-.5 10.5 5.5 10.5 14 0 8-2.5 13.5-6.5 13.5-3 0-4.5-4-4.5-10.5" />
      <path d="M30 15.5c.6 5 .4 9.5-1.5 13.5M34 15.5c-.6 5-.4 9.5 1.5 13.5" />
      <path d="M24.5 42.5c1-4 4-6.3 7.5-6.3s6.5 2.3 7.5 6.3" />
      {ojos(31, 6.5)}
      {hocicoPerro(38.5)}
    </>
  ),

  // Chihuahua: cabeza de "manzana", orejas enormes erguidas hacia afuera, ojos grandes.
  "perro-chihuahua": (
    <>
      <path d="M19 35c0-8.5 5.5-14 13-14s13 5.5 13 14c0 7.5-5.5 13.5-13 13.5S19 42.5 19 35z" />
      <path d="M23.5 23.5 9.5 7.5c-2.5 8-1 17 7.5 22.5" />
      <path d="M40.5 23.5 54.5 7.5c2.5 8 1 17-7.5 22.5" />
      <path d="M13 13.5c.6 4.8 2.2 8.5 5.5 11.5M51 13.5c-.6 4.8-2.2 8.5-5.5 11.5" />
      {ojos(33.5, 6.5, 3)}
      {hocicoPerro(40.5, 2.4)}
    </>
  ),

  // Pastor alemán: orejas altas y puntiagudas, hocico largo y la "montura" oscura.
  "perro-pastor-aleman": (
    <>
      <path d="M20 31c0-8 5-13.5 12-13.5S44 23 44 31c0 2.5-.6 4.5-1.6 6.5L38.5 46c-1.4 3-3.8 5-6.5 5s-5.1-2-6.5-5l-3.9-8.5C20.6 35.5 20 33.5 20 31z" />
      <path d="M22.5 24.5 21 6.5l10 12M41.5 24.5 43 6.5l-10 12" />
      <path d="M23.3 12l1.5 7.5M40.7 12l-1.5 7.5" />
      <path d="M22.5 28c3.5-.3 7 1.5 9.5 5 2.5-3.5 6-5.3 9.5-5" />
      <path d="M27.5 37.5c.2 2 .7 3.7 1.5 5M36.5 37.5c-.2 2-.7 3.7-1.5 5" />
      {ojos(32, 6)}
      {hocicoPerro(42.5, 3)}
    </>
  ),

  // Husky: orejas triangulares, melena en las mejillas, máscara facial y ojos claros.
  "perro-husky": (
    <>
      <path d="M16 34c0-10 6.5-16 16-16s16 6 16 16c0 2-.4 4-1 5.5l3 2-4 1 .8 3.2-3.8-.4C40.5 49 36.5 51 32 51s-8.5-2-11-5.7l-3.8.4.8-3.2-4-1 3-2c-.6-1.5-1-3.5-1-5.5z" />
      <path d="M19.5 25 17.5 8.5l11 10.5M44.5 25l2-16.5-11 10.5" />
      <path d="M20.5 14l1.2 7M43.5 14l-1.2 7" />
      <path d="M28 19c1 4 2.5 6.3 4 7.8 1.5-1.5 3-3.8 4-7.8" />
      <path d="M19.5 31.5c2.2-4.4 7.5-5.4 10.5-1.4M44.5 31.5c-2.2-4.4-7.5-5.4-10.5-1.4" />
      <circle cx="25.5" cy="34" r="2.6" />
      <circle cx="38.5" cy="34" r="2.6" />
      <circle cx="25.5" cy="34" r=".9" fill="currentColor" stroke="none" />
      <circle cx="38.5" cy="34" r=".9" fill="currentColor" stroke="none" />
      {hocicoPerro(40.5, 3)}
    </>
  ),

  // Poodle: copete rizado y orejas de rizos, cara estrecha.
  "perro-poodle": (
    <>
      <path d="M24 31c0-6 3.5-9.5 8-9.5s8 3.5 8 9.5v6.5c0 7-3.5 12-8 12s-8-5-8-12z" />
      <path d={festoneado(32, 18.5, 11, 8, 7, 160, 380)} />
      <path d={festoneado(18.5, 37, 5.5, 11, 6, 90, 290)} />
      <path d={festoneado(45.5, 37, 5.5, 11, 6, -110, 90)} />
      {ojos(33, 3.8, 2)}
      {hocicoPerro(41.5, 2.4)}
    </>
  ),

  // Bulldog francés: orejas de murciélago, cara ancha y chata, arruga y papada.
  "perro-bulldog-frances": (
    <>
      <path d="M15 37c0-9.5 7.5-16 17-16s17 6.5 17 16c0 8.5-7.5 13.5-17 13.5S15 45.5 15 37z" />
      <path d="M17.5 30C11.5 25 8 17 9 12c.7-3.6 4-4.8 7.6-3.3 5 2 10 7 12.4 13.3" />
      <path d="M46.5 30C52.5 25 56 17 55 12c-.7-3.6-4-4.8-7.6-3.3-5 2-10 7-12.4 13.3" />
      <path d="M13 14.5c1.5 4.2 4.2 7.8 8 10.5M51 14.5c-1.5 4.2-4.2 7.8-8 10.5" />
      <path d="M28 30c2.6-1.3 5.4-1.3 8 0" />
      <path d="M23 39.5c-.5 4.5 2 7.5 5.5 7.5 1.8 0 3-.8 3.5-1.8.5 1 1.7 1.8 3.5 1.8 3.5 0 6-3 5.5-7.5" />
      {ojos(34.5, 8, 2.4)}
      {hocicoPerro(37.5, 3.8, false)}
      <path d="M32 41.5v1.5M32 43c-1.5 1.5-4.5 1.6-6 0M32 43c1.5 1.5 4.5 1.6 6 0" />
    </>
  ),

  // Dálmata: orejas caídas medianas y manchas (círculos de trazo).
  "perro-dalmata": (
    <>
      <path d="M18 32c0-10 6-16.5 14-16.5s14 6.5 14 16.5v3.5c0 9.5-6 15.5-14 15.5s-14-6-14-15.5z" />
      <path d="M21 19.5c-5 .5-8.5 5-8 11.5.3 4 2 6.5 5 7 .3-6 1-12 3-18.5z" />
      <path d="M43 19.5c5 .5 8.5 5 8 11.5-.3 4-2 6.5-5 7-.3-6-1-12-3-18.5z" />
      <circle cx="27" cy="22" r="1.8" />
      <circle cx="38.5" cy="21" r="1.4" />
      <circle cx="35.5" cy="26.5" r="1.1" />
      <circle cx="22.5" cy="39.5" r="1.6" />
      <circle cx="42" cy="40.5" r="1.9" />
      <circle cx="16" cy="29.5" r="1.3" />
      <circle cx="48" cy="31" r="1.5" />
      <circle cx="37.5" cy="47" r="1.1" />
      {ojos(32, 6.5)}
      {hocicoPerro(39)}
    </>
  ),

  // Salchicha: cabeza estrecha y alargada, orejas muy largas caídas.
  "perro-salchicha": (
    <>
      <path d="M23.5 26c0-6 3.5-10 8.5-10s8.5 4 8.5 10v13c0 7-3.5 12-8.5 12s-8.5-5-8.5-12z" />
      <path d="M24.5 20.5c-6-1-10.5 4-11 13-.5 9 1 17.5 5 18.5 3.5 1 5.5-5 5.5-12.5" />
      <path d="M39.5 20.5c6-1 10.5 4 11 13 .5 9-1 17.5-5 18.5-3.5 1-5.5-5-5.5-12.5" />
      <path d="M26 25.5c1.4-.9 3-.9 4.2 0M33.8 25.5c1.2-.9 2.8-.9 4.2 0" />
      {ojos(28.5, 4.5, 2.1)}
      {hocicoPerro(42.5, 2.8)}
    </>
  ),

  // Gato común: cabeza base, orejas con interior y bigotes.
  "gato-comun": (
    <>
      <path d={CABEZA_GATO} />
      <path d={OREJAS_INTERNAS_GATO} />
      {ojosGato(33.5, 7)}
      {hocicoGato(39.5)}
    </>
  ),

  // Siamés: cabeza en cuña, orejas grandes con puntas oscuras (rayado) y máscara.
  "gato-siames": (
    <>
      <path d="M13.5 11.5 24 21c2.5-.8 5.2-1.2 8-1.2s5.5.4 8 1.2l10.5-9.5c1.5 7 1.5 14-.5 20.5-2.5 9-9 17.5-18 17.5s-15.5-8.5-18-17.5c-2-6.5-2-13.5-.5-20.5z" />
      <path d="M16.5 16.5l1 5.5M19.5 18.5l.5 3.5M47.5 16.5l-1 5.5M44.5 18.5l-.5 3.5" />
      <path d="M32 27c-4.5 0-9.5 2-12 5.5 1 7 5.5 14.5 12 14.5s11-7.5 12-14.5C41.5 29 36.5 27 32 27z" />
      {ojosGato(34, 6.3, 1.9, 2.5)}
      {hocicoGato(39.5)}
    </>
  ),

  // Persa: melena abundante festoneada, orejas pequeñas, cara chata (nariz alta).
  "gato-persa": (
    <>
      <path d={festoneado(32, 35, 20, 17, 14, -62, 242)} />
      <path d="M22.6 20 19.5 9.5l8.5 5.5c2.6-.9 5.4-.9 8 0l8.5-5.5-3.1 10.5" />
      <path d="M21 41c2.5 4.5 6.5 6.5 11 6.5s8.5-2 11-6.5" />
      {ojosGato(32.5, 7.8, 2.6, 2.6)}
      {hocicoGato(36.5)}
    </>
  ),

  // Atigrado: cabeza base con la "M" en la frente y rayas en mejillas.
  "gato-atigrado": (
    <>
      <path d={CABEZA_GATO} />
      <path d={OREJAS_INTERNAS_GATO} />
      <path d="M25.5 29l1.5-5.5 5 3.5 5-3.5 1.5 5.5" />
      <path d="M13.8 32.5h5M13.2 36.5h4.5M50.2 32.5h-5M50.8 36.5h-4.5" />
      {ojosGato(33.5, 7)}
      {hocicoGato(39.5)}
    </>
  ),

  // Negro: ojos grandes redondos con pupila rasgada y mechones de pelo.
  "gato-negro": (
    <>
      <path d={CABEZA_GATO} />
      <path d="M28.5 24.5l1-2.5 1.2 2.4 1.3-2.6 1.3 2.6 1.2-2.4 1 2.5" />
      <circle cx="24.5" cy="33" r="4.2" />
      <circle cx="39.5" cy="33" r="4.2" />
      <ellipse cx="24.5" cy="33" rx="1" ry="3" fill="currentColor" stroke="none" />
      <ellipse cx="39.5" cy="33" rx="1" ry="3" fill="currentColor" stroke="none" />
      {hocicoGato(40)}
    </>
  ),

  // Azul ruso: orejas altas y anchas, ojos almendrados con pupila y "sonrisa".
  "gato-azul-ruso": (
    <>
      <path d="M16 9.5 25 21c2.2-.7 4.6-1 7-1s4.8.3 7 1l9-11.5c2.5 7 3 14 1.5 20.5 1 2 1.5 4 1.5 6.5 0 8-8 14.5-19 14.5S13 44.5 13 36.5c0-2.5.5-4.5 1.5-6.5C13 23.5 13.5 16.5 16 9.5z" />
      <path d="M18.5 15.5l1.2 8.5M45.5 15.5l-1.2 8.5" />
      <path d="M20.5 33c2.2-2.8 6.8-2.8 9 0-2.2 2.8-6.8 2.8-9 0zM34.5 33c2.2-2.8 6.8-2.8 9 0-2.2 2.8-6.8 2.8-9 0z" />
      <circle cx="25" cy="33" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="39" cy="33" r="1.3" fill="currentColor" stroke="none" />
      <path d="M30.2 39.5h3.6L32 41.7z" fill="currentColor" />
      <path d="M32 41.7v1.3M32 43c-.8 1.6-3.4 2-4.6.4M32 43c.8 1.6 3.4 2 4.6.4M26.8 43.6l-.6-1M37.2 43.6l.6-1" />
      <path d="M22.5 41l-10-2M22.5 43.5l-10 1.2M41.5 41l10-2M41.5 43.5l10 1.2" />
    </>
  ),
};
