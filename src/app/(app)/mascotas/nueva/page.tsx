import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { crearMascota } from "@/acciones/mascotas";
import { EncabezadoPagina } from "@/components/ui";
import { EsqueletoFormulario } from "@/components/layout/Esqueletos";
import { FormMascota } from "@/components/mascotas/FormMascota";
import { hoyISO } from "@/lib/dominio/fechas";

export const metadata: Metadata = { title: "Nueva mascota · VacuPet" };

/** Registrar mascota (HU-04). */
export default function PaginaNuevaMascota() {
  return (
    <>
      <EncabezadoPagina titulo="Nueva mascota" descripcion="Solo nombre, especie y fecha de nacimiento son obligatorios." />
      <Suspense fallback={<EsqueletoFormulario />}>
        <Formulario />
      </Suspense>
    </>
  );
}

async function Formulario() {
  // "Hoy" depende de la petición: se calcula en tiempo de solicitud.
  await connection();
  return <FormMascota accion={crearMascota} hoy={hoyISO()} />;
}
