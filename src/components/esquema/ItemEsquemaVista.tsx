import type { ReactNode } from "react";
import { EstadoBadge, formatoFecha } from "@/components/ui";
import { describirIntervalos, edadMinimaLegible } from "@/lib/ui/vacunas";
import type { ItemEsquema } from "@/types/dominio";

/**
 * Una vacuna del esquema con su ficha informativa desplegable (HU-13 esc. 4).
 * `detalle` es la línea de estado/motivo y `accion` un botón opcional.
 */
export function ItemEsquemaVista({
  item,
  detalle,
  accion,
}: {
  item: ItemEsquema;
  detalle?: ReactNode;
  accion?: ReactNode;
}) {
  const v = item.vacuna;
  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="font-medium text-slate-900">
            {v.nombre}
            {v.obligatoria && (
              <span className="ml-2 rounded bg-emerald-50 px-1.5 py-0.5 text-xs font-medium text-emerald-800">
                Esencial
              </span>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
            {item.estado && <EstadoBadge estado={item.estado} />}
            {detalle}
          </div>
          {item.ultimaAplicacion && (
            <p className="text-xs text-slate-500">
              Última dosis: {formatoFecha(item.ultimaAplicacion.fecha_aplicacion)} · próxima:{" "}
              {formatoFecha(item.ultimaAplicacion.proxima_fecha)}
            </p>
          )}
        </div>
        {accion && <div className="shrink-0">{accion}</div>}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer rounded text-emerald-700 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600">
          Ficha informativa
        </summary>
        <dl className="mt-2 grid gap-x-4 gap-y-1 text-slate-700 sm:grid-cols-[max-content_1fr]">
          <dt className="font-medium text-slate-500">Previene</dt>
          <dd>{v.enfermedad_que_previene}</dd>
          <dt className="font-medium text-slate-500">Descripción</dt>
          <dd>{v.descripcion}</dd>
          <dt className="font-medium text-slate-500">Edad mínima</dt>
          <dd>{edadMinimaLegible(v.edad_minima_semanas)}</dd>
          <dt className="font-medium text-slate-500">Dosis iniciales</dt>
          <dd>{v.dosis_iniciales}</dd>
          <dt className="font-medium text-slate-500">Intervalos</dt>
          <dd>{describirIntervalos(v)}</dd>
        </dl>
      </details>
    </li>
  );
}
