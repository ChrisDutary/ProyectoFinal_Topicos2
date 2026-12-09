import Link from "next/link";
import { Show } from "@clerk/nextjs";

export default function Inicio() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <p className="text-5xl" aria-hidden>
        🐾
      </p>
      <h1 className="text-3xl font-bold sm:text-4xl">VacuPet</h1>
      <p className="max-w-md text-base opacity-80">
        Registra a tus mascotas y sus vacunas. Calculamos la próxima fecha y te avisamos
        qué está al día, qué se acerca y qué está vencido.
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        <Show when="signed-out">
          <Link
            href="/sign-up"
            className="rounded-lg bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-700"
          >
            Crear cuenta
          </Link>
          <Link
            href="/sign-in"
            className="rounded-lg border border-current px-5 py-2.5 font-medium hover:bg-black/5"
          >
            Iniciar sesión
          </Link>
        </Show>
        <Show when="signed-in">
          <Link
            href="/dashboard"
            className="rounded-lg bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-700"
          >
            Ir a mi panel
          </Link>
        </Show>
      </div>
    </main>
  );
}
