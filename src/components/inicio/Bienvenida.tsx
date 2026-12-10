import { Icono, type NombreIcono } from "@/components/marca";
import { BotonEnlace } from "@/components/ui";

const PASOS: { titulo: string; descripcion: string; icono: NombreIcono }[] = [
  { titulo: "Registra a tu mascota", descripcion: "Nombre, especie, fecha de nacimiento y una foto.", icono: "mascotas" },
  { titulo: "Agrega sus vacunas", descripcion: "La próxima dosis se calcula sola.", icono: "vacuna" },
  { titulo: "Recibe alertas y reportes", descripcion: "Te avisamos lo que vence y puedes descargar el PDF.", icono: "reportes" },
];

/** Bienvenida para quien aún no registra mascotas: 3 pasos y botón principal. */
export function Bienvenida() {
  return (
    <section
      aria-labelledby="titulo-bienvenida"
      className="rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-5 sm:p-8"
    >
      <h2 id="titulo-bienvenida" className="text-xl font-bold text-slate-900">
        Bienvenido a VacuPet
      </h2>
      <p className="mt-1 text-sm text-slate-600">Empieza en tres pasos para cuidar sus vacunas.</p>
      <ol className="mt-5 grid gap-3 sm:grid-cols-3">
        {PASOS.map((p, i) => (
          <li key={p.titulo} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white"
              aria-hidden
            >
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 font-medium text-slate-900">
                <Icono nombre={p.icono} className="size-4 shrink-0 text-emerald-700" />
                {p.titulo}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">{p.descripcion}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-6">
        <BotonEnlace href="/mascotas/nueva" className="w-full sm:w-auto">
          <Icono nombre="mas" className="size-4" />
          Registrar mi primera mascota
        </BotonEnlace>
      </div>
    </section>
  );
}
