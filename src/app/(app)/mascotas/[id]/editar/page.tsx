import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { actualizarMascota } from "@/acciones/mascotas";
import { EncabezadoPagina } from "@/components/ui";
import { EsqueletoFormulario } from "@/components/layout/Esqueletos";
import { FormMascota } from "@/components/mascotas/FormMascota";
import { hoyISO } from "@/lib/dominio/fechas";
import { urlFotoFirmada } from "@/servicios/fotos";
import { obtenerMascota } from "@/servicios/mascotas";
import { listarVacunasDeMascota } from "@/servicios/vacunas";

export const metadata: Metadata = { title: "Editar mascota · VacuPet" };

/** Editar mascota (HU-06). */
export default function PaginaEditarMascota({ params }: PageProps<"/mascotas/[id]/editar">) {
  return (
    <>
      <EncabezadoPagina titulo="Editar mascota" />
      <Suspense fallback={<EsqueletoFormulario />}>
        <Formulario params={params} />
      </Suspense>
    </>
  );
}

async function Formulario({ params }: { params: PageProps<"/mascotas/[id]/editar">["params"] }) {
  const { id } = await params;
  const mascota = await obtenerMascota(id);
  if (!mascota) notFound();
  const [fotoUrl, vacunas] = await Promise.all([
    urlFotoFirmada(mascota.foto_path),
    listarVacunasDeMascota(mascota.id),
  ]);
  return (
    <FormMascota
      accion={actualizarMascota.bind(null, mascota.id)}
      hoy={hoyISO()}
      mascota={mascota}
      fotoActualUrl={fotoUrl}
      especieBloqueada={vacunas.length > 0}
    />
  );
}
