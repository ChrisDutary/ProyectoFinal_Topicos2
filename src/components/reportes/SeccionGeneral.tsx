import { Icono } from "@/components/marca";
import { formatoMoneda } from "@/components/ui";
import { cantidad } from "@/lib/reportes/formato";
import type { ReporteMascotas } from "@/lib/reportes/tipos";
import { GraficoBarras } from "./graficos";

/**
 * Datos de todas las mascotas: gasto por mes y dónde se vacunaron.
 * El gráfico solo aparece si hay gasto en 2 o más meses (con un solo mes,
 * una frase lo dice mejor que una barra solitaria).
 */
export function SeccionGeneral({ reporte, titulo }: { reporte: ReporteMascotas; titulo: string }) {
  const mesesConGasto = reporte.gastoPorMes;
  const verGrafico = mesesConGasto.length >= 2 && reporte.gastoMensual.length >= 2;

  return (
    <section aria-labelledby="general-titulo" className="space-y-4">
      <h2 id="general-titulo" className="text-lg font-semibold text-slate-900">
        {titulo}
      </h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 sm:p-5">
          {verGrafico ? (
            <GraficoBarras
              titulo="Gasto por mes"
              descripcion={`${reporte.etiquetaPeriodo} · se muestran hasta 12 meses`}
              datos={reporte.gastoMensual.map((t) => ({ etiqueta: t.etiqueta, valor: t.total }))}
              formato="moneda"
              nombreSerie="Gasto"
              alto={200}
            />
          ) : (
            <>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Icono nombre="dinero" className="size-4 text-slate-500" />
                Gasto por mes
              </h3>
              <p className="mt-2 text-sm text-slate-700">
                {mesesConGasto.length === 0
                  ? "No hay gastos registrados en este período."
                  : `Solo hubo gasto en ${mesesConGasto[0].etiqueta}: ${formatoMoneda(mesesConGasto[0].total)}.`}
              </p>
            </>
          )}
        </div>

        <div className="min-w-0 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 sm:p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Icono nombre="veterinaria" className="size-4 text-slate-500" />
            Dónde se vacunaron
          </h3>
          {reporte.veterinarias.length === 0 ? (
            <p className="mt-2 text-sm text-slate-700">No hay vacunas registradas en este período.</p>
          ) : (
            <ul className="mt-2 divide-y divide-slate-100">
              {reporte.veterinarias.map((v) => (
                <li key={v.clave} className="flex items-start justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-slate-900">{v.etiqueta}</p>
                    <p className="break-words text-xs text-slate-500">{v.mascotas.join(", ")}</p>
                  </div>
                  <p className="shrink-0 text-sm text-slate-700">{cantidad(v.total, "vacuna")}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
