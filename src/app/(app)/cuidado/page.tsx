import { Suspense } from "react";
import type { Metadata } from "next";
import { Esqueleto } from "@/components/ui";
import { SeccionCuidado, type MascotaCuidado } from "@/components/cuidado/SeccionCuidado";
import { hoyISO } from "@/lib/dominio/fechas";
import { especieInicial } from "@/lib/cuidado/filtros";
import { urlsFotosFirmadas } from "@/servicios/fotos";
import { listarMascotas } from "@/servicios/mascotas";

export const metadata: Metadata = { title: "Cuidado · VacuPet" };

/**
 * Sección "Cuidado": guías de aseo, salud y rutina para perros y gatos.
 * El contenido es estático; solo se cargan las mascotas para elegir la especie
 * inicial (la de la mascota principal o la primera) y mostrar su avatar.
 */
export default function PaginaCuidado() {
  return (
    <Suspense fallback={<EsqueletoCuidado />}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  const mascotas = await listarMascotas();
  const urls = await urlsFotosFirmadas(mascotas.map((m) => m.foto_path));
  const datos: MascotaCuidado[] = mascotas.map((m) => ({
    id: m.id,
    nombre: m.nombre,
    especie: m.especie,
    avatar: m.avatar,
    principal: m.principal,
    url: m.foto_path ? (urls[m.foto_path] ?? null) : null,
  }));
  return <SeccionCuidado mascotas={datos} especieInicial={especieInicial(mascotas)} hoy={hoyISO()} />;
}

function EsqueletoCuidado() {
  return (
    <div className="-mx-4 -mt-6 space-y-5 bg-amber-50/80 px-4 pt-6 pb-10 sm:mx-0 sm:mt-0 sm:rounded-3xl sm:px-6" role="status" aria-label="Cargando cuidado">
      <Esqueleto className="h-10 w-40" />
      <Esqueleto className="h-11 w-full sm:w-72" />
      <Esqueleto className="h-11 w-full rounded-full sm:max-w-md" />
      <Esqueleto className="h-44 w-full rounded-[2rem]" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Esqueleto key={i} className="h-40 rounded-3xl" />
        ))}
      </div>
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
