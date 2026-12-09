import { Suspense } from "react";
import Link from "next/link";
import { Show } from "@clerk/nextjs";
import { AvisoReferencial, clasesBoton } from "@/components/ui";

const FUNCIONES = [
  {
    icono: "🐾",
    titulo: "Tus mascotas en un lugar",
    texto: "Perros y gatos con foto, edad y peso. Solo tú ves su información.",
  },
  {
    icono: "💉",
    titulo: "Registra una vacuna en segundos",
    texto: "Elige la vacuna y la fecha: la próxima dosis se calcula sola.",
  },
  {
    icono: "🔔",
    titulo: "Alertas a tiempo",
    texto: "Te avisamos con 15 días de anticipación y marcamos en rojo lo vencido.",
  },
  {
    icono: "📋",
    titulo: "Esquema recomendado",
    texto: "Mira qué vacunas esenciales le faltan según su especie y edad.",
  },
  {
    icono: "📅",
    titulo: "Calendario y reportes",
    texto: "Planifica visitas al veterinario y controla cuánto gastas.",
  },
  {
    icono: "📄",
    titulo: "Carnet en PDF",
    texto: "Descarga el carnet de vacunación para la veterinaria o un viaje.",
  },
] as const;

export default function Inicio() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="bg-gradient-to-b from-emerald-50 to-transparent px-4 pt-16 pb-12 text-center">
        <p className="text-5xl" aria-hidden>
          🐾
        </p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">VacuPet</h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-slate-700 sm:text-lg">
          El control de vacunas de tus mascotas, sin papeles ni olvidos. Registra cada dosis y te
          decimos qué está al día, qué se acerca y qué está vencido.
        </p>

        <div className="mt-6 flex min-h-11 flex-wrap justify-center gap-3">
          {/* <Show> lee la sesión (dato de la petición): con Cache Components va en <Suspense>. */}
          <Suspense fallback={<BotonesCargando />}>
            <BotonesSesion />
          </Suspense>
        </div>
      </section>
      <SeccionFunciones />
    </main>
  );
}

function BotonesSesion() {
  return (
    <>
      <Show when="signed-out">
        <Link href="/sign-up" className={`${clasesBoton("primario")} px-5 py-2.5 text-base`}>
          Crear cuenta gratis
        </Link>
        <Link href="/sign-in" className={`${clasesBoton("secundario")} px-5 py-2.5 text-base`}>
          Iniciar sesión
        </Link>
      </Show>
      <Show when="signed-in">
        <Link href="/dashboard" className={`${clasesBoton("primario")} px-5 py-2.5 text-base`}>
          Ir a mi panel
        </Link>
        <Link href="/mascotas" className={`${clasesBoton("secundario")} px-5 py-2.5 text-base`}>
          Ver mis mascotas
        </Link>
      </Show>
    </>
  );
}

/** Espacio reservado mientras se resuelve la sesión (evita saltos de diseño). */
function BotonesCargando() {
  return (
    <div className="flex gap-3" aria-hidden>
      <span className="h-11 w-40 animate-pulse rounded-lg bg-emerald-100" />
      <span className="h-11 w-36 animate-pulse rounded-lg bg-slate-200" />
    </div>
  );
}

function SeccionFunciones() {
  return (
    <>
      <section aria-labelledby="titulo-funciones" className="mx-auto w-full max-w-5xl px-4 pb-12">
        <h2 id="titulo-funciones" className="sr-only">
          Funciones
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FUNCIONES.map((f) => (
            <li key={f.titulo} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-2xl" aria-hidden>
                {f.icono}
              </p>
              <h3 className="mt-2 font-semibold text-slate-900">{f.titulo}</h3>
              <p className="mt-1 text-sm text-slate-600">{f.texto}</p>
            </li>
          ))}
        </ul>
        <div className="mx-auto mt-8 max-w-xl">
          <AvisoReferencial />
        </div>
      </section>

      <footer className="border-t border-slate-200 px-4 py-6 text-center text-xs text-slate-500">
        VacuPet · Proyecto final de Tópicos Especiales II · Universidad Tecnológica de Panamá
      </footer>
    </>
  );
}
