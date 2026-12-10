import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eliminarMascota } from "@/acciones/mascotas";
import { Icono } from "@/components/marca";
import { BotonEnlace, EstadoVacio, clasesBoton, formatoFecha } from "@/components/ui";
import { ConfirmarEliminacion } from "@/components/layout/ConfirmarEliminacion";
import { EsqueletoPagina } from "@/components/layout/Esqueletos";
import { AvatarMascota, NOMBRE_ESPECIE } from "@/components/mascotas/AvatarMascota";
import { HistorialVacunas } from "@/components/vacunas/HistorialVacunas";
import { alertas } from "@/lib/dominio/estados";
import { hoyISO } from "@/lib/dominio/fechas";
import { edadLegible } from "@/lib/ui/edad";
import { urlFotoFirmada } from "@/servicios/fotos";
import { obtenerMascota } from "@/servicios/mascotas";
import { listarVacunasDeMascota } from "@/servicios/vacunas";

export const metadata: Metadata = { title: "Ficha de mascota · VacuPet" };

type Params = PageProps<"/mascotas/[id]">["params"];

/** Ficha de la mascota con su historial de vacunas (HU-06, HU-07, HU-09, HU-23). */
export default function PaginaMascota({ params }: PageProps<"/mascotas/[id]">) {
  return (
    <>
      <Link
        href="/mascotas"
        className="mb-4 inline-flex items-center gap-1 rounded text-sm text-slate-600 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        <Icono nombre="flecha-izquierda" className="size-4" />
        Mis mascotas
      </Link>
      <Suspense fallback={<EsqueletoPagina filas={2} />}>
        <FichaMascota params={params} />
      </Suspense>
    </>
  );
}

async function FichaMascota({ params }: { params: Params }) {
  const { id } = await params;
  const mascota = await obtenerMascota(id);
  if (!mascota) notFound();

  const [fotoUrl, aplicaciones] = await Promise.all([
    urlFotoFirmada(mascota.foto_path),
    listarVacunasDeMascota(mascota.id),
  ]);
  const hoy = hoyISO();
  const pendientes = alertas(aplicaciones, hoy);
  const vencidas = pendientes.filter((a) => a.estado === "vencida").length;

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="nombre-mascota"
        className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-6"
      >
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <AvatarMascota
            url={fotoUrl}
            nombre={mascota.nombre}
            especie={mascota.especie}
            avatar={mascota.avatar}
            tamano="lg"
          />
          {!fotoUrl && (
            <Link
              href={`/mascotas/${mascota.id}/editar#avatar`}
              className="inline-flex items-center gap-1 rounded px-1 text-sm font-medium text-emerald-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <Icono nombre="editar" className="size-4" />
              Cambiar avatar
            </Link>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="text-center sm:text-left">
            <h1 id="nombre-mascota" className="text-2xl font-bold break-words text-slate-900">
              {mascota.nombre}
            </h1>
            <p className="text-slate-600">
              {NOMBRE_ESPECIE[mascota.especie]}
              {mascota.raza ? ` · ${mascota.raza}` : ""}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-slate-500">Edad</dt>
              <dd className="font-medium text-slate-900">{edadLegible(mascota.fecha_nacimiento, hoy)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Nacimiento</dt>
              <dd className="font-medium text-slate-900">{formatoFecha(mascota.fecha_nacimiento)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Peso</dt>
              <dd className="font-medium text-slate-900">
                {mascota.peso_kg != null ? `${mascota.peso_kg.toLocaleString("es-PA")} kg` : "—"}
              </dd>
            </div>
          </dl>
          {pendientes.length > 0 && (
            <p
              className={`rounded-lg px-3 py-2 text-sm ${
                vencidas > 0 ? "bg-red-50 text-red-900" : "bg-amber-50 text-amber-900"
              }`}
            >
              {vencidas > 0 && `${vencidas} ${vencidas === 1 ? "vacuna vencida" : "vacunas vencidas"}`}
              {vencidas > 0 && pendientes.length - vencidas > 0 && " · "}
              {pendientes.length - vencidas > 0 &&
                `${pendientes.length - vencidas} ${pendientes.length - vencidas === 1 ? "próxima" : "próximas"}`}
            </p>
          )}
        </div>
      </section>

      <nav aria-label="Acciones de la mascota" className="grid gap-2 sm:flex sm:flex-wrap">
        <BotonEnlace href={`/mascotas/${mascota.id}/vacunas/nueva`}>
          <Icono nombre="mas" className="size-4" />
          Registrar vacuna
        </BotonEnlace>
        <BotonEnlace href={`/mascotas/${mascota.id}/esquema`} variante="secundario">
          <Icono nombre="escudo" className="size-4" />
          Esquema recomendado
        </BotonEnlace>
        <a
          href={`/api/pdf/carnet/${mascota.id}`}
          target="_blank"
          rel="noopener"
          className={clasesBoton("secundario")}
        >
          <Icono nombre="descargar" className="size-4" />
          Descargar carnet PDF<span className="sr-only"> (se abre en una pestaña nueva)</span>
        </a>
        <BotonEnlace href={`/mascotas/${mascota.id}/editar`} variante="secundario">
          <Icono nombre="editar" className="size-4" />
          Editar
        </BotonEnlace>
        <ConfirmarEliminacion
          accion={eliminarMascota.bind(null, mascota.id)}
          textoBoton="Eliminar mascota"
          titulo={`¿Eliminar a ${mascota.nombre}?`}
          descripcion="También se borrarán todas sus vacunas registradas y su foto. Esta acción no se puede deshacer."
        />
      </nav>

      <section aria-labelledby="titulo-historial" className="space-y-3">
        <h2 id="titulo-historial" className="text-lg font-semibold text-slate-900">
          Historial de vacunas
        </h2>
        {aplicaciones.length === 0 ? (
          <EstadoVacio
            icono="vacuna"
            titulo="Sin vacunas registradas"
            descripcion="Registra la primera vacuna o revisa el esquema recomendado para su especie y edad."
            accion={
              <BotonEnlace href={`/mascotas/${mascota.id}/vacunas/nueva`}>
                <Icono nombre="mas" className="size-4" />
                Registrar vacuna
              </BotonEnlace>
            }
          />
        ) : (
          <HistorialVacunas aplicaciones={aplicaciones} hoy={hoy} />
        )}
      </section>
    </div>
  );
}
