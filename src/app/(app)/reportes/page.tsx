import { Suspense } from "react";
import { FormularioFiltros } from "@/components/reportes/FormularioFiltros";
import { PestanasInforme } from "@/components/reportes/PestanasInforme";
import { VistaInforme } from "@/components/reportes/VistaInforme";
import { AvisoReferencial, BotonEnlace, clasesBoton, EncabezadoPagina, EstadoVacio, MensajeError, Tarjeta } from "@/components/ui";
import { hoyISO } from "@/lib/dominio/fechas";
import { describirFiltros } from "@/lib/reportes/formato";
import { construirInforme } from "@/lib/reportes/informes";
import { construirQuery, metaInforme, parsearParametrosReporte } from "@/lib/reportes/parametros";
import { cargarDatosReportes } from "@/servicios/reportes";

export const metadata = { title: "Reportes · VacuPet" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * Reportes (HU-18 a HU-23). Pestaña y filtros viajan en la URL (?tab=&mascota=
 * &vacuna=&desde=&hasta=&dias=), así cada vista se puede compartir y el PDF usa
 * exactamente los mismos parámetros. Lo dinámico va dentro de <Suspense>.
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
  const hoy = hoyISO();
  const { tab, filtros, dias } = parametros;
  const meta = metaInforme(tab);
  const urlPdf = `/api/pdf/reporte?${construirQuery(parametros)}`;

  if (datos.mascotas.length === 0) {
    return (
      <>
        <EncabezadoPagina titulo="Reportes" descripcion="Consulta y descarga los informes de vacunación." />
        <EstadoVacio
          titulo="Aún no hay datos para reportar"
          descripcion="Registra una mascota y sus vacunas para ver tus informes."
          accion={<BotonEnlace href="/mascotas/nueva">Registrar mascota</BotonEnlace>}
        />
      </>
    );
  }

  const informe = construirInforme(tab, datos, filtros, hoy, dias);

  return (
    <>
      <EncabezadoPagina
        titulo="Reportes"
        descripcion="Consulta tus informes y descárgalos en PDF."
        acciones={
          // <a> normal: es una descarga (Route Handler), no una página.
          <a href={urlPdf} className={clasesBoton("primario")} download>
            Descargar PDF
          </a>
        }
      />
      <div className="space-y-5">
        <PestanasInforme parametros={parametros} />
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{meta.titulo}</h2>
          <p className="text-sm text-slate-600">{meta.descripcion}</p>
        </div>
        <Tarjeta>
          <FormularioFiltros parametros={parametros} mascotas={datos.mascotas} catalogo={datos.catalogo} />
          <p className="mt-3 text-xs text-slate-500" aria-live="polite">
            {describirFiltros(tab, filtros, dias, datos)}
          </p>
        </Tarjeta>
        {parametros.errores.length > 0 && (
          <MensajeError>Se ignoraron filtros no válidos: {parametros.errores.join(" ")}</MensajeError>
        )}
        <VistaInforme informe={informe} />
        {(tab === "faltantes" || tab === "cumplimiento") && <AvisoReferencial />}
      </div>
    </>
  );
}

function EsqueletoReportes() {
  return (
    <div className="animate-pulse space-y-5" aria-busy="true" aria-label="Cargando reportes">
      <div className="flex items-end justify-between">
        <div className="h-8 w-40 rounded bg-slate-200" />
        <div className="h-9 w-36 rounded-lg bg-slate-200" />
      </div>
      <div className="h-10 rounded bg-slate-200" />
      <div className="h-24 rounded-xl bg-slate-200" />
      <div className="h-64 rounded-xl bg-slate-200" />
    </div>
  );
}
