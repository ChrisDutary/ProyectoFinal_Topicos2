/**
 * Dibujos de los íconos (viewBox 24×24). Solo trazos: el <svg> contenedor pone
 * stroke="currentColor", fill="none", grosor 1.75 y extremos redondeados.
 * Los "puntos" se dibujan como `h.01` (con linecap redondo se ven como un punto).
 */
import type { ReactNode } from "react";
import type { NombreIcono } from "./nombres";

/** Huella: almohadilla + 4 dedos. Se reutiliza en el ícono "mascotas". */
const huella = (
  <>
    <path d="M12 12.5c-2.6 0-5 2.7-5 5.1 0 1.5 1.1 2.6 2.6 2.6.9 0 1.6-.5 2.4-.5s1.5.5 2.4.5c1.5 0 2.6-1.1 2.6-2.6 0-2.4-2.4-5.1-5-5.1z" />
    <circle cx="5.2" cy="10.6" r="1.7" />
    <circle cx="9" cy="6.4" r="1.8" />
    <circle cx="15" cy="6.4" r="1.8" />
    <circle cx="18.8" cy="10.6" r="1.7" />
  </>
);

export const DIBUJOS_ICONO: Record<NombreIcono, ReactNode> = {
  panel: (
    <>
      <rect x="3.5" y="3.5" width="7" height="9" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="5" rx="1.5" />
      <rect x="13.5" y="11.5" width="7" height="9" rx="1.5" />
      <rect x="3.5" y="15.5" width="7" height="5" rx="1.5" />
    </>
  ),
  mascotas: huella,
  calendario: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
      <path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01" />
    </>
  ),
  reportes: (
    <>
      <path d="M4 3.5V20h16.5" />
      <path d="M8.5 16.5v-4M12.5 16.5V7.5M16.5 16.5v-6.5" />
    </>
  ),
  vacuna: (
    <g transform="rotate(45 12 12)">
      <path d="M9.5 2h5M12 2v3.5" />
      <rect x="9" y="5.5" width="6" height="10.5" rx="1" />
      <path d="M9 9h2.5M9 12h2.5M12 16v6" />
    </g>
  ),
  alerta: (
    <>
      <path d="M10.3 4.2 2.7 17.5A2 2 0 0 0 4.4 20.5h15.2a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z" />
      <path d="M12 9.5v4M12 17h.01" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.5h.01" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.3 2.7 2.7L16 9.6" />
    </>
  ),
  reloj: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </>
  ),
  escudo: (
    <>
      <path d="M12 3 19 5.8v5.4c0 4.6-3 8.1-7 9.8-4-1.7-7-5.2-7-9.8V5.8z" />
      <path d="m9 12 2.2 2.2L15.2 10" />
    </>
  ),
  dinero: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6 12h.01M18 12h.01" />
    </>
  ),
  descargar: (
    <>
      <path d="M12 3.5v11.5M7 10l5 5 5-5" />
      <path d="M4.5 19.5h15" />
    </>
  ),
  documento: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
  mas: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  editar: (
    <>
      <path d="M16.3 3.7a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" />
      <path d="m14.3 5.7 3 3" />
    </>
  ),
  eliminar: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
      <path d="m6 7 1 12.2A2 2 0 0 0 9 21h6a2 2 0 0 0 2-1.8L18 7" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  camara: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </>
  ),
  "flecha-izquierda": (
    <>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </>
  ),
  "flecha-derecha": (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  perro: (
    <>
      <path d="M6.8 10.5C6.8 7 9.1 4.5 12 4.5s5.2 2.5 5.2 6v3.3c0 3.5-2.3 6-5.2 6s-5.2-2.5-5.2-6z" />
      <path d="M7.6 6.2C5.3 5.3 2.8 6.9 3 10c.2 2.7 1.4 4.3 3.4 4.5" />
      <path d="M16.4 6.2c2.3-.9 4.8.7 4.6 3.8-.2 2.7-1.4 4.3-3.4 4.5" />
      <path d="M10 10.8h.01M14 10.8h.01" />
      <path d="M11 14.6h2l-1 1.1z" />
    </>
  ),
  gato: (
    <>
      <path d="M5 4.5 8.8 8a8 8 0 0 1 6.4 0L19 4.5v8c0 4-3.1 7-7 7s-7-3-7-7z" />
      <path d="M9.5 12h.01M14.5 12h.01" />
      <path d="M11.1 14.8h1.8l-.9 1z" />
      <path d="M3 13.5l3 .5M3 16.5l3-.5M21 13.5l-3 .5M21 16.5l-3-.5" />
    </>
  ),
  veterinaria: (
    <>
      <path d="M5 3h2M13 3h2" />
      <path d="M6 3v5a4 4 0 0 0 8 0V3" />
      <path d="M10 12v2.5a4.5 4.5 0 0 0 9 0V13" />
      <circle cx="19" cy="11" r="2" />
    </>
  ),
  inicio: (
    <>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M10 20v-5.5h4V20" />
    </>
  ),
  cuidado: (
    <>
      <path d="M10 3.5S4.5 9.6 4.5 13.6a5.5 5.5 0 0 0 11 0C15.5 9.6 10 3.5 10 3.5z" />
      <path d="M18.5 3v4M16.5 5h4M19 13v3M17.5 14.5h3" />
    </>
  ),
  corazon: (
    <>
      <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4" />
      <path d="M12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20" />
    </>
  ),
  burbuja: (
    <>
      <path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-9L6.5 21v-3.5H4A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5z" />
      <path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" />
    </>
  ),
  cerrar: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
};
