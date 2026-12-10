/**
 * Tabla responsive (server component): en pantallas chicas se desplaza en
 * horizontal dentro de su contenedor, sin romper el ancho de la página.
 */
import type { ReactNode } from "react";

export type Columna = { texto: string; alinear?: "izq" | "der" };

export function Tabla({
  titulo,
  columnas,
  children,
  pie,
  compacta = false,
}: {
  /** Leyenda accesible de la tabla (se muestra oculta para lectores de pantalla). */
  titulo: string;
  columnas: Columna[];
  children: ReactNode;
  pie?: ReactNode;
  /** Tablas de pocas columnas en tarjetas angostas: sin ancho mínimo (evita que la última columna quede oculta). */
  compacta?: boolean;
}) {
  return (
    <div className={compacta ? "overflow-x-auto" : "-mx-4 overflow-x-auto sm:mx-0"}>
      <table className={`w-full border-collapse text-left text-sm ${compacta ? "" : "min-w-[34rem]"}`}>
        <caption className="sr-only">{titulo}</caption>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
            {columnas.map((c) => (
              <th
                key={c.texto}
                scope="col"
                className={`px-3 py-2 font-semibold ${c.alinear === "der" ? "text-right" : ""}`}
              >
                {c.texto}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
        {pie && (
          <tfoot>
            <tr className="border-t border-slate-200 font-medium text-slate-900">{pie}</tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

export function Celda({
  children,
  alinear,
  className = "",
}: {
  children: ReactNode;
  alinear?: "izq" | "der";
  className?: string;
}) {
  return (
    <td className={`px-3 py-2 align-top text-slate-800 ${alinear === "der" ? "text-right tabular-nums" : ""} ${className}`}>
      {children}
    </td>
  );
}
