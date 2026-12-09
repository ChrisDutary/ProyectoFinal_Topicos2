import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { registrarVacuna } from "@/acciones/vacunas";
import { EncabezadoPagina } from "@/components/ui";
import { EsqueletoFormulario } from "@/components/layout/Esqueletos";
import { FormVacuna } from "@/components/vacunas/FormVacuna";
import { hoyISO } from "@/lib/dominio/fechas";
import { listarCatalogo } from "@/servicios/catalogo";
import { obtenerMascota } from "@/servicios/mascotas";
import { listarVacunasDeMascota } from "@/servicios/vacunas";

export const metadata: Metadata = { title: "Registrar vacuna · VacuPet" };

type Props = PageProps<"/mascotas/[id]/vacunas/nueva">;

/** Registrar vacuna aplicada (HU-08). Acepta `?vacuna=<id>` para preseleccionar. */
export default function PaginaNuevaVacuna({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<EsqueletoFormulario campos={2} />}>
      <Contenido params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenido({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const mascota = await obtenerMascota(id);
  if (!mascota) notFound();

  const [catalogo, aplicaciones] = await Promise.all([
    listarCatalogo(mascota.especie),
    listarVacunasDeMascota(mascota.id),
  ]);
  const vacunaInicial = typeof sp.vacuna === "string" ? sp.vacuna : undefined;

  return (
    <>
      <EncabezadoPagina
        titulo={`Registrar vacuna de ${mascota.nombre}`}
        descripcion="Elige la vacuna y la fecha. La próxima dosis se calcula sola."
      />
      <FormVacuna
        accion={registrarVacuna}
        mascotaId={mascota.id}
        catalogo={catalogo}
        aplicaciones={aplicaciones.map(({ id, vacuna_id, fecha_aplicacion }) => ({ id, vacuna_id, fecha_aplicacion }))}
        hoy={hoyISO()}
        fechaMinima={mascota.fecha_nacimiento}
        vacunaInicial={vacunaInicial}
      />
    </>
  );
}
