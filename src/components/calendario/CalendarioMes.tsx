import Link from "next/link";
import { Icono } from "@/components/marca";
import { ESTILO_ESTADO } from "@/components/ui";
import {
  DIAS_SEMANA,
  agruparPorFecha,
  claveMes,
  construirGrillaMes,
  desplazarMes,
  fechaLarga,
  tituloMes,
  type Mes,
} from "@/lib/ui/calendario";
import type { VacunaConEstado } from "@/types/dominio";

/**
 * Vista mensual (HU-16): grilla lunes–domingo con las próximas dosis
 * coloreadas por estado. En móvil cada día muestra puntos de color y la
 * lista del mes (debajo) da el detalle.
 */
export function CalendarioMes({
  mes,
  hoy,
  eventos,
}: {
  mes: Mes;
  hoy: string;
  /** Últimas aplicaciones cuya proxima_fecha cae en el mes. */
  eventos: VacunaConEstado[];
}) {
  const semanas = construirGrillaMes(mes);
  const porDia = agruparPorFecha(eventos, (e) => e.proxima_fecha);
  const anterior = claveMes(desplazarMes(mes, -1));
  const siguiente = claveMes(desplazarMes(mes, 1));
  const clasesNav =
    "inline-flex min-h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

  return (
    <section aria-labelledby="titulo-mes" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="titulo-mes" className="text-xl font-semibold text-slate-900" aria-live="polite">
          {tituloMes(mes)}
        </h2>
        <nav aria-label="Cambiar de mes" className="flex gap-2">
          <Link href={`/calendario?mes=${anterior}`} className={clasesNav}>
            <Icono nombre="flecha-izquierda" className="size-4" />
            <span className="sr-only">Mes anterior</span>
          </Link>
          <Link href="/calendario" className={clasesNav}>
            Hoy
          </Link>
          <Link href={`/calendario?mes=${siguiente}`} className={clasesNav}>
            <Icono nombre="flecha-derecha" className="size-4" />
            <span className="sr-only">Mes siguiente</span>
          </Link>
        </nav>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-medium text-slate-600" aria-hidden>
          {DIAS_SEMANA.map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>
        <ol className="grid grid-cols-7">
          {semanas.flat().map((celda) => {
            const delDia = celda.delMes ? (porDia.get(celda.fecha) ?? []) : [];
            const esHoy = celda.fecha === hoy;
            return (
              <li
                key={celda.fecha}
                className={`min-h-14 min-w-0 border-b border-r border-slate-100 p-1 sm:min-h-24 sm:p-1.5 [&:nth-child(7n)]:border-r-0 ${
                  celda.delMes ? "" : "bg-slate-50/70"
                }`}
              >
                {celda.delMes && (
                  <>
                    <span className="sr-only">
                      {fechaLarga(celda.fecha)}
                      {delDia.length > 0 ? `: ${delDia.length} dosis` : ""}
                    </span>
                    <span
                      aria-hidden
                      className={`inline-flex size-6 items-center justify-center rounded-full text-xs ${
                        esHoy ? "bg-emerald-600 font-bold text-white" : "text-slate-700"
                      }`}
                    >
                      {celda.dia}
                    </span>
                    {delDia.length > 0 && (
                      <>
                        {/* Móvil: puntos */}
                        <div className="mt-1 flex flex-wrap gap-0.5 px-0.5 sm:hidden" aria-hidden>
                          {delDia.map((e) => (
                            <span key={e.id} className={`size-2 rounded-full ${ESTILO_ESTADO[e.estado].punto}`} />
                          ))}
                        </div>
                        {/* Escritorio: chips con mascota y vacuna */}
                        <ul className="mt-1 hidden min-w-0 space-y-1 sm:block">
                          {delDia.map((e) => (
                            <li key={e.id}>
                              <Link
                                href={`/mascotas/${e.mascota_id}`}
                                title={`${e.mascota_nombre} · ${e.vacuna_nombre} (${ESTILO_ESTADO[e.estado].etiqueta})`}
                                className={`block truncate rounded px-1.5 py-0.5 text-xs ring-1 ring-inset focus-visible:outline-2 focus-visible:outline-emerald-600 ${ESTILO_ESTADO[e.estado].clases}`}
                              >
                                <span className="font-medium">{e.mascota_nombre}</span> · {e.vacuna_nombre}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600" aria-label="Leyenda de colores">
        {(["al_dia", "proxima", "vencida"] as const).map((e) => (
          <span key={e} className="inline-flex items-center gap-1.5">
            <span className={`size-2.5 rounded-full ${ESTILO_ESTADO[e].punto}`} aria-hidden />
            {ESTILO_ESTADO[e].etiqueta}
          </span>
        ))}
      </div>
    </section>
  );
}
