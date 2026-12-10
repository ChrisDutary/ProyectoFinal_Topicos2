/**
 * Kit de UI compartido (orquestador). Úsalo en todas las pantallas para que
 * la app se vea consistente. Si necesitas una variante nueva, agrégala aquí
 * y repórtalo en tu bitácora.
 */
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { EstadoVacuna } from "@/types/dominio";
import { AVISO_REFERENCIAL } from "@/lib/dominio/esquema";
import { Icono, type NombreIcono } from "@/components/marca";

// ------------------------------- Botones -------------------------------

const VARIANTES = {
  primario: "bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:outline-emerald-600",
  secundario:
    "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 focus-visible:outline-slate-400",
  peligro: "bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600",
} as const;

export type VarianteBoton = keyof typeof VARIANTES;

export function clasesBoton(variante: VarianteBoton = "primario"): string {
  return `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTES[variante]}`;
}

export function Boton({
  variante = "primario",
  className = "",
  ...props
}: ComponentProps<"button"> & { variante?: VarianteBoton }) {
  return <button className={`${clasesBoton(variante)} ${className}`} {...props} />;
}

export function BotonEnlace({
  variante = "primario",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variante?: VarianteBoton }) {
  return <Link className={`${clasesBoton(variante)} ${className}`} {...props} />;
}

// ------------------------------ Contenedores ---------------------------

export function Tarjeta({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}
      {...props}
    />
  );
}

export function EncabezadoPagina({
  titulo,
  descripcion,
  acciones,
}: {
  titulo: string;
  descripcion?: string;
  acciones?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold break-words text-slate-900">{titulo}</h1>
        {descripcion && <p className="mt-1 text-sm text-slate-600">{descripcion}</p>}
      </div>
      {acciones && <div className="flex flex-wrap gap-2">{acciones}</div>}
    </div>
  );
}

export function EstadoVacio({
  titulo,
  descripcion,
  accion,
  icono,
}: {
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
  /** Ícono lineal opcional sobre el título. */
  icono?: NombreIcono;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
      {icono && (
        <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <Icono nombre={icono} className="size-6" />
        </span>
      )}
      <p className="font-medium text-slate-800">{titulo}</p>
      {descripcion && <p className="mt-1 text-sm text-slate-600">{descripcion}</p>}
      {accion && <div className="mt-4 flex justify-center">{accion}</div>}
    </div>
  );
}

// ------------------------------- Estados -------------------------------

export const ESTILO_ESTADO: Record<EstadoVacuna, { etiqueta: string; clases: string; punto: string }> = {
  al_dia: { etiqueta: "Al día", clases: "bg-emerald-50 text-emerald-800 ring-emerald-200", punto: "bg-emerald-500" },
  proxima: { etiqueta: "Próxima", clases: "bg-amber-50 text-amber-800 ring-amber-200", punto: "bg-amber-500" },
  vencida: { etiqueta: "Vencida", clases: "bg-red-50 text-red-800 ring-red-200", punto: "bg-red-500" },
};

/** Colores para gráficos (Recharts) coherentes con los estados. */
export const COLOR_ESTADO: Record<EstadoVacuna, string> = {
  al_dia: "#10b981",
  proxima: "#f59e0b",
  vencida: "#ef4444",
};

export function EstadoBadge({ estado }: { estado: EstadoVacuna }) {
  const e = ESTILO_ESTADO[estado];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${e.clases}`}
    >
      <span className={`size-1.5 rounded-full ${e.punto}`} aria-hidden />
      {e.etiqueta}
    </span>
  );
}

// -------------------------------- Avisos -------------------------------

/** Aviso obligatorio en el esquema recomendado y fichas de vacunas. */
export function AvisoReferencial() {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900" role="note">
      <Icono nombre="info" className="mt-0.5 size-4 shrink-0 text-sky-700" />
      <span>{AVISO_REFERENCIAL}</span>
    </p>
  );
}

export function MensajeError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
      <Icono nombre="alerta" className="mt-0.5 size-4 shrink-0 text-red-600" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

// ------------------------------ Formateo -------------------------------

/** "2026-03-05" → "05/03/2026" (formato Panamá). */
export function formatoFecha(fecha: string): string {
  const [a, m, d] = fecha.split("-");
  return `${d}/${m}/${a}`;
}

/** 12.5 → "B/. 12.50" (balboa, equivalente a USD). */
export function formatoMoneda(valor: number): string {
  return `B/. ${valor.toFixed(2)}`;
}

// ---------------------------- Formularios (A3) ---------------------------

/**
 * Clases comunes de inputs, selects y textareas. `conError` pinta el borde rojo.
 * Móvil: `text-base` (16 px) evita que iOS haga zoom al enfocar (lo que "descuadra"
 * la página) y `min-w-0` impide que un input de fecha empuje el ancho del contenedor.
 */
export function clasesInput(conError = false): string {
  return `block w-full min-w-0 max-w-full rounded-lg border bg-white px-3 py-2 text-base text-slate-900 sm:text-sm shadow-sm placeholder:text-slate-400 focus:outline-2 focus:outline-offset-1 disabled:bg-slate-100 ${
    conError ? "border-red-400 focus:outline-red-500" : "border-slate-300 focus:outline-emerald-600"
  }`;
}

/**
 * Envoltorio de un campo: etiqueta, ayuda opcional y error.
 * El input debe usar `id={id}` y `aria-describedby={idsDescripcion(id, ...)}`.
 */
export function Campo({
  id,
  etiqueta,
  opcional = false,
  ayuda,
  error,
  children,
  className = "",
}: {
  id: string;
  etiqueta: string;
  opcional?: boolean;
  ayuda?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-1 ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {etiqueta}
        {opcional && <span className="ml-1 font-normal text-slate-500">(opcional)</span>}
      </label>
      {children}
      {ayuda && (
        <p id={`${id}-ayuda`} className="text-xs text-slate-600">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

/** Valor de `aria-describedby` para un input dentro de `<Campo>`. */
export function idsDescripcion(id: string, conAyuda: boolean, conError: boolean): string | undefined {
  const ids = [conAyuda && `${id}-ayuda`, conError && `${id}-error`].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

/** Etiqueta gris para dosis anteriores de una serie (no generan alertas). */
export function BadgeReemplazada() {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
      Reemplazada
    </span>
  );
}

/** Bloque gris animado para esqueletos de carga. */
export function Esqueleto({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} aria-hidden />;
}
