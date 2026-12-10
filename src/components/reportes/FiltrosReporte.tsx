import Link from "next/link";
import { construirQuery, PERIODOS } from "@/lib/reportes/parametros";
import type { Periodo } from "@/lib/reportes/tipos";
import type { Mascota } from "@/types/dominio";

function Chip({ href, activo, children }: { href: string; activo: boolean; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={activo ? "page" : undefined}
        className={`inline-flex min-h-9 items-center rounded-full px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
          activo
            ? "bg-emerald-600 text-white"
            : "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
        }`}
      >
        {children}
      </Link>
    </li>
  );
}

/**
 * Filtros mínimos como enlaces (chips): funcionan sin JavaScript y la URL se
 * puede compartir. Se envuelven en varias líneas en pantallas angostas.
 */
export function FiltrosReporte({
  mascotas,
  mascotaId,
  periodo,
}: {
  mascotas: Pick<Mascota, "id" | "nombre">[];
  mascotaId?: string;
  periodo: Periodo;
}) {
  const url = (p: { mascotaId?: string; periodo: Periodo }) => {
    const q = construirQuery(p);
    return q ? `/reportes?${q}` : "/reportes";
  };
  const ordenadas = [...mascotas].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  return (
    <div className="space-y-3">
      {ordenadas.length > 1 && (
        <nav aria-labelledby="filtro-mascota">
          <p id="filtro-mascota" className="mb-1.5 text-sm font-medium text-slate-700">
            Ver mascota
          </p>
          <ul className="flex flex-wrap gap-2">
            <Chip href={url({ periodo })} activo={!mascotaId}>
              Todas
            </Chip>
            {ordenadas.map((m) => (
              <Chip key={m.id} href={url({ mascotaId: m.id, periodo })} activo={m.id === mascotaId}>
                {m.nombre}
              </Chip>
            ))}
          </ul>
        </nav>
      )}
      <nav aria-labelledby="filtro-periodo">
        <p id="filtro-periodo" className="mb-1.5 text-sm font-medium text-slate-700">
          Historial y gastos de
        </p>
        <ul className="flex flex-wrap gap-2">
          {PERIODOS.map((p) => (
            <Chip key={p.id} href={url({ mascotaId, periodo: p.id })} activo={p.id === periodo}>
              {p.etiqueta}
            </Chip>
          ))}
        </ul>
      </nav>
    </div>
  );
}
