import Link from "next/link";
import type { Mascota } from "@/types/dominio";
import { edadLegible } from "@/lib/ui/edad";
import { AvatarMascota, NOMBRE_ESPECIE } from "./AvatarMascota";
import { NOMBRE_SEXO } from "./datosExtra";

/** Tarjeta de la lista de mascotas; toda la tarjeta enlaza a la ficha. */
export function TarjetaMascota({
  mascota,
  fotoUrl,
  hoy,
  vencidas,
  proximas,
}: {
  mascota: Mascota;
  fotoUrl: string | null;
  hoy: string;
  vencidas: number;
  proximas: number;
}) {
  return (
    <Link
      href={`/mascotas/${mascota.id}`}
      className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
    >
      <AvatarMascota url={fotoUrl} nombre={mascota.nombre} especie={mascota.especie} avatar={mascota.avatar} />
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-lg font-semibold text-slate-900 group-hover:text-emerald-800">
          {mascota.nombre}
        </h2>
        <p className="truncate text-sm text-slate-600">
          {NOMBRE_ESPECIE[mascota.especie]}
          {mascota.raza ? ` · ${mascota.raza}` : ""}
        </p>
        <p className="text-sm text-slate-600">
          {edadLegible(mascota.fecha_nacimiento, hoy)}
          {mascota.sexo && <span className="text-slate-500"> · {NOMBRE_SEXO[mascota.sexo]}</span>}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {vencidas > 0 && (
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-800 ring-1 ring-inset ring-red-200">
              {vencidas} {vencidas === 1 ? "vencida" : "vencidas"}
            </span>
          )}
          {proximas > 0 && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
              {proximas} {proximas === 1 ? "próxima" : "próximas"}
            </span>
          )}
          {vencidas + proximas === 0 && (
            <span className="rounded-full bg-slate-50 px-2 py-0.5 text-xs text-slate-600 ring-1 ring-inset ring-slate-200">
              Sin alertas
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
