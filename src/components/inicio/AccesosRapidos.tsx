import Link from "next/link";
import { Icono, type NombreIcono } from "@/components/marca";

/** Cuatro accesos rápidos con ícono (2×2 en móvil, 4 en fila en escritorio). */
export function AccesosRapidos({ hrefRegistrarVacuna }: { hrefRegistrarVacuna: string }) {
  const accesos: { href: string; etiqueta: string; icono: NombreIcono }[] = [
    { href: hrefRegistrarVacuna, etiqueta: "Registrar vacuna", icono: "vacuna" },
    { href: "/mascotas/nueva", etiqueta: "Nueva mascota", icono: "mas" },
    { href: "/calendario", etiqueta: "Ver calendario", icono: "calendario" },
    { href: "/reportes", etiqueta: "Reportes y PDF", icono: "reportes" },
  ];
  return (
    <section aria-labelledby="titulo-accesos" className="min-w-0">
      <h2 id="titulo-accesos" className="mb-3 text-lg font-semibold text-slate-900">
        Accesos rápidos
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {accesos.map((a) => (
          <li key={a.etiqueta}>
            <Link
              href={a.href}
              className="flex h-full flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center text-sm font-medium text-slate-800 shadow-sm transition hover:border-emerald-300 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <Icono nombre={a.icono} className="size-5" />
              </span>
              {a.etiqueta}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
