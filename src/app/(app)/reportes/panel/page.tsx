import { Suspense } from "react";
import { ListaProximas } from "@/components/dashboard/ListaProximas";
import { TarjetasKpi } from "@/components/dashboard/TarjetasKpi";
import { GraficoBarras, GraficoDonaEstados } from "@/components/reportes/graficos";
import { Icono } from "@/components/marca";
import { BotonEnlace, EncabezadoPagina, EstadoVacio, formatoFecha, Tarjeta } from "@/components/ui";
import { hoyISO } from "@/lib/dominio/fechas";
import { construirDashboard } from "@/lib/reportes/dashboard";
import { cargarDatosReportes } from "@/servicios/reportes";

export const metadata = { title: "Panel de gráficas · VacuPet" };

/**
 * Panel de gráficas (HU-17, antes /dashboard). Vive dentro de Reportes; la
 * landing tras iniciar sesión ahora es /inicio. Con Cache Components, todo lo
 * dinámico vive dentro de <Suspense>; la página solo arma el cascarón.
 */
export default function PaginaPanel() {
  return (
    <Suspense fallback={<EsqueletoDashboard />}>
      <ContenidoDashboard />
    </Suspense>
  );
}

async function ContenidoDashboard() {
  const datos = await cargarDatosReportes();
  // La hora se lee DESPUÉS de los datos dinámicos (regla de Cache Components).
  const hoy = hoyISO();
  const d = construirDashboard(datos, hoy);
  const sinMascotas = datos.mascotas.length === 0;

  return (
    <section className="space-y-6">
      <EncabezadoPagina
        titulo="Panel de gráficas"
        descripcion={`Resumen de la vacunación de tus mascotas al ${formatoFecha(hoy)}.`}
        acciones={
          <BotonEnlace href="/reportes" variante="secundario">
            <Icono nombre="flecha-izquierda" className="size-4" />
            Volver a reportes
          </BotonEnlace>
        }
      />

      <TarjetasKpi resumen={d.resumen} />

      {sinMascotas ? (
        <EstadoVacio
          titulo="Aún no tienes mascotas registradas"
          descripcion="Registra a tu primera mascota para llevar su control de vacunas, recibir alertas y ver tus reportes."
          accion={<BotonEnlace href="/mascotas/nueva">Registrar mi primera mascota</BotonEnlace>}
        />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <Tarjeta className="min-w-0">
              <GraficoDonaEstados
                titulo="Estado de las vacunas"
                descripcion="Última dosis de cada vacuna por mascota"
                datos={d.porEstado}
              />
            </Tarjeta>
            <Tarjeta className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900">Próximas dosis (30 días)</h2>
              <p className="mb-2 text-xs text-slate-500">Toca el nombre para abrir la ficha de la mascota</p>
              <ListaProximas proximas={d.proximas30} />
            </Tarjeta>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Tarjeta className="min-w-0">
              <GraficoBarras
                titulo="Gasto por mes"
                descripcion="Últimos 12 meses (solo vacunas con costo registrado)"
                datos={d.gastoUltimos12Meses.map((t) => ({ etiqueta: t.etiqueta, valor: t.total }))}
                formato="moneda"
                nombreSerie="Gasto"
              />
            </Tarjeta>
            <Tarjeta className="min-w-0">
              <GraficoBarras
                titulo="Cumplimiento por mascota"
                descripcion="% del esquema obligatorio al día"
                datos={d.cumplimiento.map((c) => ({ etiqueta: c.mascota.nombre, valor: c.porcentaje }))}
                formato="porcentaje"
                horizontal
                maximo={100}
                nombreSerie="Cumplimiento"
              />
            </Tarjeta>
          </div>
        </>
      )}
    </section>
  );
}

function EsqueletoDashboard() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Cargando panel de gráficas">
      <div className="h-8 w-56 rounded bg-slate-200" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-20 rounded-xl bg-slate-200" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-72 rounded-xl bg-slate-200" />
        <div className="h-72 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}
