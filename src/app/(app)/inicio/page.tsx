import { Suspense } from "react";
import type { Metadata } from "next";
import { currentUser } from "@clerk/nextjs/server";
import { AccesosRapidos } from "@/components/inicio/AccesosRapidos";
import { Bienvenida } from "@/components/inicio/Bienvenida";
import { EsqueletoInicio } from "@/components/inicio/EsqueletoInicio";
import { LoQueToca } from "@/components/inicio/LoQueToca";
import { MisMascotas } from "@/components/inicio/MisMascotas";
import { Saludo } from "@/components/inicio/Saludo";
import { hoyISO } from "@/lib/dominio/fechas";
import {
  fraseEstado,
  hrefRegistrarVacuna,
  pendientesInicio,
  resumenMascotas,
} from "@/lib/inicio/resumen";
import { urlsFotosFirmadas } from "@/servicios/fotos";
import { cargarDatosReportes } from "@/servicios/reportes";

export const metadata: Metadata = { title: "Inicio · VacuPet" };

/**
 * Inicio (landing tras iniciar sesión): saludo con el estado general, lo que
 * toca esta semana, mascotas y accesos rápidos. Sin gráficas (están en
 * /reportes/panel). Con Cache Components, todo lo dinámico va en <Suspense>.
 */
export default function PaginaInicio() {
  return (
    <Suspense fallback={<EsqueletoInicio />}>
      <ContenidoInicio />
    </Suspense>
  );
}

async function ContenidoInicio() {
  const [usuario, datos] = await Promise.all([currentUser(), cargarDatosReportes()]);
  const nombre = usuario?.firstName ?? null;

  if (datos.mascotas.length === 0) {
    return (
      <div className="space-y-6">
        <Saludo nombre={nombre} frase={null} />
        <Bienvenida />
      </div>
    );
  }

  const fotos = await urlsFotosFirmadas(datos.mascotas.map((m) => m.foto_path));
  // La hora se lee DESPUÉS de los datos dinámicos (regla de Cache Components).
  const hoy = hoyISO();

  return (
    <div className="space-y-8">
      <Saludo nombre={nombre} frase={fraseEstado(datos.aplicaciones, hoy)} />
      <LoQueToca
        pendientes={pendientesInicio(datos.aplicaciones, hoy)}
        mascotas={datos.mascotas}
        fotos={fotos}
      />
      <MisMascotas resumenes={resumenMascotas(datos.mascotas, datos.aplicaciones, hoy)} fotos={fotos} />
      <AccesosRapidos hrefRegistrarVacuna={hrefRegistrarVacuna(datos.mascotas)} />
    </div>
  );
}
