import Link from "next/link";
import { eliminarVacuna } from "@/acciones/vacunas";
import { ConfirmarEliminacion } from "@/components/layout/ConfirmarEliminacion";
import { Icono } from "@/components/marca";
import { BadgeReemplazada, EstadoBadge, formatoFecha, formatoMoneda } from "@/components/ui";
import { prepararHistorial, textoDias } from "@/lib/ui/vacunas";
import { diferenciaEnDias } from "@/lib/dominio/fechas";
import type { VacunaAplicadaDetalle } from "@/types/dominio";

/**
 * Historial de vacunas de una mascota (HU-09, HU-12).
 * Tabla en escritorio y tarjetas en móvil. Solo la última aplicación de cada
 * vacuna muestra estado; las anteriores aparecen como "Reemplazada".
 */
export function HistorialVacunas({
  aplicaciones,
  hoy,
}: {
  aplicaciones: VacunaAplicadaDetalle[];
  hoy: string;
}) {
  const filas = prepararHistorial(aplicaciones, hoy);

  const estadoCelda = (f: (typeof filas)[number]) =>
    f.estado ? (
      <div className="flex flex-col items-start gap-0.5">
        <EstadoBadge estado={f.estado} />
        {f.estado !== "al_dia" && (
          <span className="text-xs text-slate-600">{textoDias(diferenciaEnDias(hoy, f.proxima_fecha))}</span>
        )}
      </div>
    ) : (
      <BadgeReemplazada />
    );

  const acciones = (f: (typeof filas)[number]) => (
    <div className="flex flex-wrap items-center gap-3">
      <Link
        href={`/mascotas/${f.mascota_id}/vacunas/${f.id}/editar`}
        className="inline-flex items-center gap-1 rounded px-1 text-sm font-medium text-emerald-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        <Icono nombre="editar" className="size-4" />
        Editar<span className="sr-only"> {f.vacuna_nombre} del {formatoFecha(f.fecha_aplicacion)}</span>
      </Link>
      <ConfirmarEliminacion
        compacto
        accion={eliminarVacuna.bind(null, f.id)}
        titulo="¿Eliminar este registro?"
        descripcion={`Se eliminará la dosis de ${f.vacuna_nombre} aplicada el ${formatoFecha(
          f.fecha_aplicacion,
        )}. Las demás dosis se renumeran y sus próximas fechas se recalculan.`}
      />
    </div>
  );

  return (
    <>
      {/* Escritorio */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Historial de vacunas, de la más reciente a la más antigua</caption>
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th scope="col" className="px-3 py-2">Aplicación</th>
              <th scope="col" className="px-3 py-2">Vacuna</th>
              <th scope="col" className="px-3 py-2">Veterinario</th>
              <th scope="col" className="px-3 py-2">Lote</th>
              <th scope="col" className="px-3 py-2 text-right">Costo</th>
              <th scope="col" className="px-3 py-2">Próxima</th>
              <th scope="col" className="px-3 py-2">Estado</th>
              <th scope="col" className="px-3 py-2"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filas.map((f) => (
              <tr key={f.id} className={f.esUltima ? "" : "text-slate-500"}>
                <td className="whitespace-nowrap px-3 py-2">{formatoFecha(f.fecha_aplicacion)}</td>
                <td className="px-3 py-2">
                  <span className="font-medium text-slate-900">{f.vacuna_nombre}</span>
                  <span className="block text-xs text-slate-500">Dosis {f.numeroDosis}</span>
                </td>
                <td className="px-3 py-2">{f.veterinario ?? "—"}</td>
                <td className="px-3 py-2">{f.lote ?? "—"}</td>
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  {f.costo != null ? formatoMoneda(f.costo) : "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-2">{formatoFecha(f.proxima_fecha)}</td>
                <td className="px-3 py-2">{estadoCelda(f)}</td>
                <td className="px-3 py-2">{acciones(f)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Móvil */}
      <ul className="space-y-3 md:hidden">
        {filas.map((f) => (
          <li key={f.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className={`font-medium ${f.esUltima ? "text-slate-900" : "text-slate-500"}`}>
                  {f.vacuna_nombre} <span className="text-xs font-normal text-slate-500">· dosis {f.numeroDosis}</span>
                </p>
                <p className="text-sm text-slate-600">Aplicada el {formatoFecha(f.fecha_aplicacion)}</p>
              </div>
              {estadoCelda(f)}
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
              <dt className="text-slate-500">Próxima</dt>
              <dd className="text-slate-800">{formatoFecha(f.proxima_fecha)}</dd>
              {f.veterinario && (
                <>
                  <dt className="text-slate-500">Veterinario</dt>
                  <dd className="text-slate-800">{f.veterinario}</dd>
                </>
              )}
              {f.lote && (
                <>
                  <dt className="text-slate-500">Lote</dt>
                  <dd className="text-slate-800">{f.lote}</dd>
                </>
              )}
              {f.costo != null && (
                <>
                  <dt className="text-slate-500">Costo</dt>
                  <dd className="text-slate-800">{formatoMoneda(f.costo)}</dd>
                </>
              )}
            </dl>
            {f.observaciones && <p className="mt-2 text-sm text-slate-600">{f.observaciones}</p>}
            <div className="mt-3 border-t border-slate-100 pt-2">{acciones(f)}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
