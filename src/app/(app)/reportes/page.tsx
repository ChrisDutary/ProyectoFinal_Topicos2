import { Suspense } from "react";
import { Icono } from "@/components/marca";
import { FiltrosReporte } from "@/components/reportes/FiltrosReporte";
import { ResumenGeneral } from "@/components/reportes/ResumenGeneral";
import { SeccionGeneral } from "@/components/reportes/SeccionGeneral";
import { TarjetaReporteMascota } from "@/components/reportes/TarjetaReporteMascota";
import { BotonEnlace, clasesBoton, EncabezadoPagina, EstadoVacio, MensajeError } from "@/components/ui";
import { AVISO_REFERENCIAL } from "@/lib/dominio/esquema";
import { hoyISO } from "@/lib/dominio/fechas";
import { construirQuery, parsearParametrosReporte } from "@/lib/reportes/parametros";
import { construirReporteMascotas } from "@/lib/reportes/resumen";
import { urlsFotosFirmadas } from "@/servicios/fotos";
import { cargarDatosReportes } from "@/servicios/reportes";

export const metadata = { title: "Reportes · VacuPet" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * Reportes (HU-18 a HU-23) como "una tarjeta por mascota". Los filtros
 * (?mascota=&periodo=) viajan en la URL: funcionan sin JS y el PDF usa los
 * mismos parámetros. Lo dinámico va dentro de <Suspense>.
 */
export default function PaginaReportes({ searchParams }: Props) {
  return (
    <section>
      <Suspense fallback={<EsqueletoReportes />}>
        <ContenidoReportes searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function ContenidoReportes({ searchParams }: Props) {
  const parametros = parsearParametrosReporte(await searchParams);
  const datos = await cargarDatosReportes();

  if (datos.mascotas.length === 0) {
    return (
      <>
        <EncabezadoPagina titulo="Reportes" descripcion="Aquí verás cómo van las vacunas de tus mascotas." />
        <EstadoVacio
          titulo="Aún no hay nada que mostrar"
          descripcion="Registra a tu mascota y sus vacunas para ver su reporte."
          accion={<BotonEnlace href="/mascotas/nueva">Registrar mascota</BotonEnlace>}
        />
      </>
    );
  }

  const fotos = await urlsFotosFirmadas(datos.mascotas.map((m) => m.foto_path));
  // La hora se lee DESPUÉS de los datos dinámicos (regla de Cache Components).
  const hoy = hoyISO();
  const reporte = construirReporteMascotas(datos, hoy, parametros);
  const query = construirQuery({ mascotaId: reporte.mascotaId, periodo: reporte.periodo });
  const urlPdf = `/api/pdf/reporte${query ? `?${query}` : ""}`;
  const filtrada = reporte.mascotaId ? reporte.mascotas[0] : undefined;
  const errores = [
    ...parametros.errores,
    ...(parametros.mascotaId && !reporte.mascotaId ? ["No encontramos esa mascota; mostramos todas."] : []),
  ];

  return (
    <>
      <EncabezadoPagina
        titulo="Reportes"
        descripcion="Cómo van las vacunas de tus mascotas y qué toca hacer."
        acciones={
          <>
            <BotonEnlace href="/reportes/panel" variante="secundario">
              <Icono nombre="panel" className="size-4 text-emerald-700" />
              Ver panel con gráficas
            </BotonEnlace>
            {/* <a> normal: es una descarga (Route Handler), no una página. */}
            <a href={urlPdf} className={clasesBoton("primario")} download>
              <Icono nombre="descargar" className="size-4" />
              Descargar PDF
            </a>
          </>
        }
      />
      <div className="space-y-6">
        <FiltrosReporte mascotas={datos.mascotas} mascotaId={reporte.mascotaId} periodo={reporte.periodo} />
        {errores.length > 0 && <MensajeError>{errores.join(" ")}</MensajeError>}

        <ResumenGeneral resumen={reporte.general} etiquetaPeriodo={reporte.etiquetaPeriodo} />

        <div className="grid gap-4 lg:grid-cols-2">
          {reporte.mascotas.map((r) => (
            <TarjetaReporteMascota
              key={r.mascota.id}
              resumen={r}
              fotoUrl={r.mascota.foto_path ? (fotos[r.mascota.foto_path] ?? null) : null}
              etiquetaPeriodo={reporte.etiquetaPeriodo}
            />
          ))}
        </div>

        <SeccionGeneral
          reporte={reporte}
          titulo={filtrada ? `Gastos y veterinarias de ${filtrada.mascota.nombre}` : "Todas tus mascotas"}
        />

        <p className="flex items-start gap-2 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-900" role="note">
          <Icono nombre="info" className="mt-0.5 size-4 shrink-0" />
          {AVISO_REFERENCIAL}
        </p>
      </div>
    </>
  );
}

function EsqueletoReportes() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Cargando reportes">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="h-8 w-40 rounded bg-slate-200" />
        <div className="h-9 w-36 rounded-lg bg-slate-200" />
      </div>
      <div className="h-9 w-full max-w-md rounded-full bg-slate-200" />
      <div className="h-36 rounded-2xl bg-slate-200" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-96 rounded-2xl bg-slate-200" />
        <div className="h-96 rounded-2xl bg-slate-200" />
      </div>
    </div>
  );
}
