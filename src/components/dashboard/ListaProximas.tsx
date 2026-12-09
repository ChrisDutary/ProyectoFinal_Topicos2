import Link from "next/link";
import { EstadoBadge, formatoFecha } from "@/components/ui";
import { textoDias } from "@/lib/reportes/formato";
import type { VacunaConEstado } from "@/types/dominio";

/** Lista de próximas dosis con enlace a la ficha de cada mascota (server component). */
export function ListaProximas({ proximas }: { proximas: VacunaConEstado[] }) {
  if (proximas.length === 0) {
    return (
      <p className="rounded-lg bg-emerald-50 px-3 py-6 text-center text-sm text-emerald-800">
        No hay dosis en los próximos 30 días.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-slate-100">
      {proximas.map((p) => (
        <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
          <div className="min-w-0">
            <Link
              href={`/mascotas/${p.mascota_id}`}
              className="font-medium text-slate-900 underline-offset-2 hover:text-emerald-700 hover:underline"
            >
              {p.mascota_nombre}
            </Link>
            <p className="truncate text-sm text-slate-600">{p.vacuna_nombre}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm font-medium tabular-nums text-slate-900">{formatoFecha(p.proxima_fecha)}</p>
            <div className="mt-0.5 flex items-center justify-end gap-2">
              <span className="text-xs text-slate-500">{textoDias(p.diasRestantes)}</span>
              <EstadoBadge estado={p.estado} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
