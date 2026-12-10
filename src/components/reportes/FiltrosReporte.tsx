import Link from "next/link";
import { Icono, type NombreIcono } from "@/components/marca";
import { construirQuery, PERIODOS } from "@/lib/reportes/parametros";
import type { Periodo } from "@/lib/reportes/tipos";
import type { Mascota } from "@/types/dominio";

function Chip({ href, activo, children }: { href: string; activo: boolean; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={activo ? "page" : undefined}
        className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium leading-none whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
          activo
            ? "bg-emerald-600 text-white shadow-sm"
            : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50 hover:text-emerald-800 hover:ring-emerald-200"
        }`}
      >
        {activo && <Icono nombre="check" className="size-4" />}
        {children}
      </Link>
    </li>
  );
}

function Etiqueta({ id, icono, children }: { id: string; icono: NombreIcono; children: React.ReactNode }) {
  return (
    <p id={id} className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-slate-800">
      <Icono nombre={icono} className="size-4 text-emerald-600" />
      {children}
    </p>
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
    <div className="space-y-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:p-5">
      {ordenadas.length > 1 && (
        <nav aria-labelledby="filtro-mascota">
          <Etiqueta id="filtro-mascota" icono="mascotas">Ver mascota</Etiqueta>
          <ul className="flex flex-wrap gap-2.5">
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
        <Etiqueta id="filtro-periodo" icono="calendario">
          Período <span className="font-normal text-slate-500">(historial y gastos)</span>
        </Etiqueta>
        <ul className="flex flex-wrap gap-2.5">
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
