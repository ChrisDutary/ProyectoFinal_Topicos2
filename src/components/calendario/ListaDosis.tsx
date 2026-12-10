import Link from "next/link";
import { EstadoBadge, formatoFecha } from "@/components/ui";
import { textoDias } from "@/lib/ui/vacunas";
import type { VacunaConEstado } from "@/types/dominio";

/**
 * Lista de dosis con estado (alertas o dosis del mes). Cada fila enlaza a la
 * ficha de la mascota y muestra los días restantes o de atraso.
 */
export function ListaDosis({ dosis, vacio }: { dosis: VacunaConEstado[]; vacio: string }) {
  if (dosis.length === 0) {
    return <p className="rounded-lg bg-white px-3 py-4 text-sm text-slate-600 ring-1 ring-slate-200">{vacio}</p>;
  }
  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {dosis.map((d) => (
        <li key={d.id}>
          <Link
            href={`/mascotas/${d.mascota_id}`}
            className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-600"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-900">
                {d.mascota_nombre} <span className="font-normal text-slate-600">· {d.vacuna_nombre}</span>
              </p>
              <p className="text-sm text-slate-600">
                {formatoFecha(d.proxima_fecha)} · {d.estado === "al_dia" ? `en ${d.diasRestantes} días` : textoDias(d.diasRestantes)}
              </p>
            </div>
            <span className="shrink-0">
              <EstadoBadge estado={d.estado} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
