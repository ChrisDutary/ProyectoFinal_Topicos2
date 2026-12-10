import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icono } from "@/components/marca";
import { AvisoReferencial, BotonEnlace, EncabezadoPagina, Tarjeta } from "@/components/ui";
import { AvatarMascota } from "@/components/mascotas/AvatarMascota";
import { EsqueletoPagina } from "@/components/layout/Esqueletos";
import { BarraCumplimiento } from "@/components/esquema/BarraCumplimiento";
import { ItemEsquemaVista } from "@/components/esquema/ItemEsquemaVista";
import { evaluarEsquema } from "@/lib/dominio/esquema";
import { hoyISO } from "@/lib/dominio/fechas";
import { edadLegible } from "@/lib/ui/edad";
import { motivoLegible } from "@/lib/ui/vacunas";
import { listarCatalogo } from "@/servicios/catalogo";
import { urlFotoFirmada } from "@/servicios/fotos";
import { obtenerMascota } from "@/servicios/mascotas";
import { listarVacunasDeMascota } from "@/servicios/vacunas";
import type { ItemEsquema } from "@/types/dominio";

export const metadata: Metadata = { title: "Esquema recomendado · VacuPet" };

type Props = PageProps<"/mascotas/[id]/esquema">;

/** Esquema recomendado y vacunas faltantes (HU-13, HU-14). */
export default function PaginaEsquema({ params }: Props) {
  return (
    <div className="space-y-6">
      <AvisoReferencial />
      <Suspense fallback={<EsqueletoPagina />}>
        <Contenido params={params} />
      </Suspense>
    </div>
  );
}

async function Contenido({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const mascota = await obtenerMascota(id);
  if (!mascota) notFound();

  const [catalogo, aplicadas, fotoUrl] = await Promise.all([
    listarCatalogo(mascota.especie),
    listarVacunasDeMascota(mascota.id),
    urlFotoFirmada(mascota.foto_path),
  ]);
  const hoy = hoyISO();
  const resultado = evaluarEsquema({ mascota, catalogo, aplicadas, hoy });
  const por = (c: ItemEsquema["categoria"]) => resultado.items.filter((i) => i.categoria === c);
  const faltantes = por("faltante");
  const aplicadasItems = por("aplicada");
  const opcionales = por("opcional");
  const pendientes = por("pendiente_por_edad");
  const urlRegistrar = (vacunaId: string) => `/mascotas/${mascota.id}/vacunas/nueva?vacuna=${vacunaId}`;

  return (
    <>
      <Link
        href={`/mascotas/${mascota.id}`}
        className="inline-flex items-center gap-1 rounded text-sm text-slate-600 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        <Icono nombre="flecha-izquierda" className="size-4" />
        Ficha de {mascota.nombre}
      </Link>
      <div className="flex items-start gap-3">
        <AvatarMascota
          url={fotoUrl}
          nombre={mascota.nombre}
          especie={mascota.especie}
          avatar={mascota.avatar}
          tamano="sm"
        />
        <div className="min-w-0 flex-1">
          <EncabezadoPagina
            titulo={`Esquema recomendado de ${mascota.nombre}`}
            descripcion={`${mascota.especie === "perro" ? "Perro" : "Gato"} · ${edadLegible(mascota.fecha_nacimiento, hoy)} (${resultado.edadSemanas} semanas)`}
          />
        </div>
      </div>

      <Tarjeta>
        <BarraCumplimiento porcentaje={resultado.porcentajeCumplimiento} />
        <p className="mt-2 text-xs text-slate-600">
          Se calcula sobre las vacunas esenciales que ya corresponden por edad. Las opcionales no afectan el
          porcentaje.
        </p>
      </Tarjeta>

      {resultado.items.length === 0 && (
        <p className="text-sm text-slate-600">No hay vacunas en el catálogo para esta especie.</p>
      )}

      <Seccion titulo="Faltantes" descripcion="Vacunas esenciales que conviene aplicar." items={faltantes}>
        {faltantes.map((item) => (
          <ItemEsquemaVista
            key={item.vacuna.id}
            item={item}
            detalle={<span className="font-medium text-red-700">{motivoLegible(item)}</span>}
            accion={
              <BotonEnlace href={urlRegistrar(item.vacuna.id)} className="w-full sm:w-auto">
                <Icono nombre="vacuna" className="size-4" />
                Registrar<span className="sr-only"> {item.vacuna.nombre}</span>
              </BotonEnlace>
            }
          />
        ))}
      </Seccion>

      <Seccion titulo="Aplicadas" descripcion="Serie completa y vigente." items={aplicadasItems}>
        {aplicadasItems.map((item) => (
          <ItemEsquemaVista
            key={item.vacuna.id}
            item={item}
            detalle={<span>{item.dosisAplicadas} dosis registradas</span>}
          />
        ))}
      </Seccion>

      <Seccion titulo="Opcionales" descripcion="Según el estilo de vida de tu mascota; consulta a tu veterinario." items={opcionales}>
        {opcionales.map((item) => (
          <ItemEsquemaVista
            key={item.vacuna.id}
            item={item}
            detalle={
              item.dosisAplicadas > 0 ? (
                <span>
                  {item.dosisAplicadas} de {item.dosisRequeridas} dosis
                </span>
              ) : (
                <span>Sin aplicar</span>
              )
            }
            accion={
              <BotonEnlace href={urlRegistrar(item.vacuna.id)} variante="secundario" className="w-full sm:w-auto">
                <Icono nombre="vacuna" className="size-4" />
                Registrar<span className="sr-only"> {item.vacuna.nombre}</span>
              </BotonEnlace>
            }
          />
        ))}
      </Seccion>

      <Seccion titulo="Pendientes por edad" descripcion="Aún no tiene la edad mínima; no cuentan como faltantes." items={pendientes}>
        {pendientes.map((item) => (
          <ItemEsquemaVista
            key={item.vacuna.id}
            item={item}
            detalle={
              <span>
                Desde la semana {item.vacuna.edad_minima_semanas} (faltan{" "}
                {item.vacuna.edad_minima_semanas - resultado.edadSemanas}{" "}
                {item.vacuna.edad_minima_semanas - resultado.edadSemanas === 1 ? "semana" : "semanas"})
              </span>
            }
          />
        ))}
      </Seccion>
    </>
  );
}

function Seccion({
  titulo,
  descripcion,
  items,
  children,
}: {
  titulo: string;
  descripcion: string;
  items: ItemEsquema[];
  children: ReactNode;
}) {
  if (items.length === 0) return null;
  const idTitulo = `seccion-${titulo.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <section aria-labelledby={idTitulo} className="space-y-3">
      <div>
        <h2 id={idTitulo} className="text-lg font-semibold text-slate-900">
          {titulo} <span className="text-sm font-normal text-slate-500">({items.length})</span>
        </h2>
        <p className="text-sm text-slate-600">{descripcion}</p>
      </div>
      <ul className="space-y-3">{children}</ul>
    </section>
  );
}
