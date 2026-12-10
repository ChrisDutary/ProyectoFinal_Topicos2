import { Suspense } from "react";
import type { Metadata } from "next";
import { Icono } from "@/components/marca";
import { EncabezadoPagina } from "@/components/ui";
import { EsqueletoPagina } from "@/components/layout/Esqueletos";
import { CalendarioMes } from "@/components/calendario/CalendarioMes";
import { ListaDosis } from "@/components/calendario/ListaDosis";
import { alertas, conEstado, ordenarPorProximaFecha, ultimasAplicaciones } from "@/lib/dominio/estados";
import { hoyISO } from "@/lib/dominio/fechas";
import { estaEnMes, parsearMes, tituloMes } from "@/lib/ui/calendario";
import { listarVacunasUsuario } from "@/servicios/vacunas";

export const metadata: Metadata = { title: "Calendario · VacuPet" };

/** Calendario de próximas dosis y alertas (HU-15, HU-16). Mes vía `?mes=YYYY-MM`. */
export default function PaginaCalendario({ searchParams }: PageProps<"/calendario">) {
  return (
    <>
      <EncabezadoPagina
        titulo="Calendario"
        descripcion="Próximas dosis de todas tus mascotas, coloreadas por estado."
      />
      <Suspense fallback={<EsqueletoPagina filas={2} />}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/calendario">, "searchParams">) {
  const [sp, aplicaciones] = await Promise.all([searchParams, listarVacunasUsuario()]);
  const hoy = hoyISO();
  const mes = parsearMes(sp.mes, hoy);

  const ultimas = conEstado(ultimasAplicaciones(aplicaciones), hoy);
  const delMes = ordenarPorProximaFecha(ultimas.filter((a) => estaEnMes(a.proxima_fecha, mes)));
  const pendientes = alertas(aplicaciones, hoy);
  const vencidas = [...pendientes.filter((a) => a.estado === "vencida")].sort(
    (a, b) => a.diasRestantes - b.diasRestantes,
  );
  const proximas = pendientes.filter((a) => a.estado === "proxima");

  return (
    <div className="space-y-8">
      <CalendarioMes mes={mes} hoy={hoy} eventos={delMes} />

      <section aria-labelledby="titulo-dosis-mes" className="space-y-2">
        <h2 id="titulo-dosis-mes" className="text-lg font-semibold text-slate-900">
          Dosis de {tituloMes(mes).toLowerCase()}
        </h2>
        <ListaDosis dosis={delMes} vacio="No hay dosis programadas para este mes." />
      </section>

      <section aria-labelledby="titulo-alertas" className="space-y-4">
        <h2 id="titulo-alertas" className="text-lg font-semibold text-slate-900">
          Alertas
        </h2>
        {pendientes.length === 0 ? (
          <p className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-900">
            <Icono nombre="check" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
            <span>Todo al día: no hay vacunas vencidas ni próximas en los siguientes 15 días.</span>
          </p>
        ) : (
          <>
            {vencidas.length > 0 && (
              <div className="space-y-2">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-red-800">
                  <Icono nombre="alerta" className="size-4" />
                  Vencidas ({vencidas.length})
                </h3>
                <ListaDosis dosis={vencidas} vacio="" />
              </div>
            )}
            {proximas.length > 0 && (
              <div className="space-y-2">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-amber-800">
                  <Icono nombre="reloj" className="size-4" />
                  Próximas 15 días ({proximas.length})
                </h3>
                <ListaDosis dosis={proximas} vacio="" />
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
