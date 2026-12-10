import { Icono } from "@/components/marca";
import { AvatarMascota } from "@/components/mascotas/AvatarMascota";
import { BotonEnlace, EstadoBadge, formatoFecha } from "@/components/ui";
import { hrefRegistrarDosis, textoPlazo } from "@/lib/inicio/resumen";
import type { Mascota, VacunaConEstado } from "@/types/dominio";

/**
 * "Lo que toca": vencidas y próximas de la semana, con acceso directo a
 * registrar la dosis (formulario con la vacuna preseleccionada).
 */
export function LoQueToca({
  pendientes,
  mascotas,
  fotos,
}: {
  pendientes: VacunaConEstado[];
  mascotas: Mascota[];
  fotos: Record<string, string | null>;
}) {
  const porId = new Map(mascotas.map((m) => [m.id, m]));

  return (
    <section aria-labelledby="titulo-lo-que-toca" className="min-w-0">
      <h2 id="titulo-lo-que-toca" className="mb-3 text-lg font-semibold text-slate-900">
        Lo que toca
      </h2>
      {pendientes.length === 0 ? (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-emerald-700">
            <Icono nombre="escudo" className="size-5" />
          </span>
          <p className="min-w-0 text-sm">
            <span className="font-medium">Nada pendiente esta semana.</span> Tus mascotas están protegidas.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {pendientes.map((ap) => {
            const mascota = porId.get(ap.mascota_id);
            const foto = mascota?.foto_path ? (fotos[mascota.foto_path] ?? null) : null;
            return (
              <li
                key={ap.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {mascota && (
                    <AvatarMascota
                      url={foto}
                      nombre={mascota.nombre}
                      especie={mascota.especie}
                      avatar={mascota.avatar}
                      tamano="sm"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{ap.vacuna_nombre}</p>
                    <p className="truncate text-sm text-slate-600">{ap.mascota_nombre}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                      <EstadoBadge estado={ap.estado} />
                      <span>
                        {textoPlazo(ap.diasRestantes)} · {formatoFecha(ap.proxima_fecha)}
                      </span>
                    </div>
                  </div>
                </div>
                <BotonEnlace
                  href={hrefRegistrarDosis(ap)}
                  variante={ap.estado === "vencida" ? "primario" : "secundario"}
                  className="w-full shrink-0 sm:w-auto"
                >
                  <Icono nombre="vacuna" className="size-4" />
                  Registrar dosis
                </BotonEnlace>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
