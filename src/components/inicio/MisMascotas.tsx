import Link from "next/link";
import { Icono } from "@/components/marca";
import { AvatarMascota } from "@/components/mascotas/AvatarMascota";
import { EstadoBadge, formatoFecha } from "@/components/ui";
import type { ResumenMascotaInicio } from "@/lib/inicio/resumen";

/** Ancho de cada elemento del carrusel (móvil) y celda normal desde `sm`. */
const CLASES_ITEM = "w-[72%] max-w-64 shrink-0 snap-start sm:w-auto sm:max-w-none";
const CLASES_TARJETA =
  "flex h-full flex-col items-center gap-2 rounded-2xl border p-4 text-center shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

/**
 * "Mis mascotas": carrusel horizontal con scroll-snap en móvil y grid en escritorio.
 * El scroll horizontal queda DENTRO del contenedor (overflow-x-auto + min-w-0),
 * así la página nunca se desborda a 390 px.
 */
export function MisMascotas({
  resumenes,
  fotos,
}: {
  resumenes: ResumenMascotaInicio[];
  fotos: Record<string, string | null>;
}) {
  return (
    <section aria-labelledby="titulo-mis-mascotas" className="min-w-0">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 id="titulo-mis-mascotas" className="text-lg font-semibold text-slate-900">
          Mis mascotas
        </h2>
        <Link href="/mascotas" className="text-sm font-medium text-emerald-700 hover:text-emerald-800">
          Ver todas
        </Link>
      </div>
      <ul className="flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
        {resumenes.map(({ mascota, estado, proxima }) => (
          <li key={mascota.id} className={CLASES_ITEM}>
            <Link
              href={`/mascotas/${mascota.id}`}
              className={`${CLASES_TARJETA} border-slate-200 bg-white hover:border-emerald-300 hover:shadow-md`}
            >
              <AvatarMascota
                url={mascota.foto_path ? (fotos[mascota.foto_path] ?? null) : null}
                nombre={mascota.nombre}
                especie={mascota.especie}
                avatar={mascota.avatar}
              />
              <p className="w-full truncate font-semibold text-slate-900">{mascota.nombre}</p>
              {estado ? (
                <EstadoBadge estado={estado} />
              ) : (
                <span className="rounded-full bg-slate-50 px-2.5 py-0.5 text-xs text-slate-600 ring-1 ring-inset ring-slate-200">
                  Sin vacunas
                </span>
              )}
              <p className="w-full text-xs text-slate-600">
                {proxima ? (
                  <>
                    <span className="block truncate">Próxima: {proxima.vacuna_nombre}</span>
                    <span>{formatoFecha(proxima.proxima_fecha)}</span>
                  </>
                ) : (
                  "Agrega su primera vacuna"
                )}
              </p>
            </Link>
          </li>
        ))}
        <li className={CLASES_ITEM}>
          <Link
            href="/mascotas/nueva"
            className={`${CLASES_TARJETA} justify-center border-dashed border-emerald-300 bg-emerald-50/50 text-emerald-800 hover:bg-emerald-50`}
          >
            <span className="flex size-16 items-center justify-center rounded-full bg-white ring-1 ring-emerald-200">
              <Icono nombre="mas" className="size-7" />
            </span>
            <span className="font-medium">Agregar mascota</span>
          </Link>
        </li>
      </ul>
    </section>
  );
}
