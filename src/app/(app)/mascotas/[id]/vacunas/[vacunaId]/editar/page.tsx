import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { actualizarVacuna } from "@/acciones/vacunas";
import { EncabezadoPagina } from "@/components/ui";
import { EsqueletoFormulario } from "@/components/layout/Esqueletos";
import { FormVacuna } from "@/components/vacunas/FormVacuna";
import { hoyISO } from "@/lib/dominio/fechas";
import { listarCatalogo } from "@/servicios/catalogo";
import { obtenerMascota } from "@/servicios/mascotas";
import { listarVacunasDeMascota } from "@/servicios/vacunas";

export const metadata: Metadata = { title: "Editar vacuna · VacuPet" };

type Props = PageProps<"/mascotas/[id]/vacunas/[vacunaId]/editar">;

/** Editar vacuna aplicada (HU-10): al guardar el servidor recalcula toda la serie. */
export default function PaginaEditarVacuna({ params }: Props) {
  return (
    <Suspense fallback={<EsqueletoFormulario campos={2} />}>
      <Contenido params={params} />
    </Suspense>
  );
}

async function Contenido({ params }: Pick<Props, "params">) {
  const { id, vacunaId } = await params;
  const mascota = await obtenerMascota(id);
  if (!mascota) notFound();

  const [catalogo, aplicaciones] = await Promise.all([
    listarCatalogo(mascota.especie),
    listarVacunasDeMascota(mascota.id),
  ]);
  const registro = aplicaciones.find((a) => a.id === vacunaId);
  if (!registro) notFound();

  return (
    <>
      <EncabezadoPagina
        titulo={`Editar ${registro.vacuna_nombre}`}
        descripcion={`Mascota: ${mascota.nombre}. Si cambias la fecha se recalculan las próximas fechas de toda la serie.`}
      />
      <FormVacuna
        accion={actualizarVacuna.bind(null, registro.id)}
        mascotaId={mascota.id}
        catalogo={catalogo}
        aplicaciones={aplicaciones.map(({ id, vacuna_id, fecha_aplicacion }) => ({ id, vacuna_id, fecha_aplicacion }))}
        hoy={hoyISO()}
        fechaMinima={mascota.fecha_nacimiento}
        registro={registro}
      />
    </>
  );
}
