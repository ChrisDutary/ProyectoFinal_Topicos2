import Link from "next/link";
import { construirQuery, INFORMES } from "@/lib/reportes/parametros";
import type { ParametrosReporte } from "@/lib/reportes/tipos";

/**
 * Pestañas de informes como enlaces (?tab=), conservando los filtros.
 * Navegación accesible: <nav> + aria-current en la pestaña activa.
 */
export function PestanasInforme({ parametros }: { parametros: ParametrosReporte }) {
  return (
    <nav aria-label="Informes" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-1 border-b border-slate-200">
        {INFORMES.map((inf) => {
          const activa = inf.id === parametros.tab;
          return (
            <li key={inf.id}>
              <Link
                href={`/reportes?${construirQuery({ ...parametros, tab: inf.id })}`}
                aria-current={activa ? "page" : undefined}
                scroll={false}
                className={`-mb-px inline-block border-b-2 px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                  activa
                    ? "border-emerald-600 text-emerald-700"
                    : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
                }`}
              >
                {inf.titulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
