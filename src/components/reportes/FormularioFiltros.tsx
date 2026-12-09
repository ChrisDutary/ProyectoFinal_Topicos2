import Link from "next/link";
import { clasesBoton } from "@/components/ui";
import { metaInforme, OPCIONES_DIAS } from "@/lib/reportes/parametros";
import { ETIQUETA_ESPECIE, type ParametrosReporte } from "@/lib/reportes/tipos";
import type { CatalogoVacuna, Mascota } from "@/types/dominio";

const CAMPO =
  "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200";
const ETIQUETA = "block text-xs font-medium text-slate-700";

/**
 * Filtros por GET (sin JavaScript): el servidor vuelve a validar todo con el
 * esquema de A1. Solo muestra los campos que aplican al informe actual.
 */
export function FormularioFiltros({
  parametros,
  mascotas,
  catalogo,
}: {
  parametros: ParametrosReporte;
  mascotas: Mascota[];
  catalogo: CatalogoVacuna[];
}) {
  const { tab, filtros, dias } = parametros;
  const aplica = metaInforme(tab).filtros;
  const porEspecie = (["perro", "gato"] as const).map((e) => ({
    especie: e,
    vacunas: catalogo.filter((v) => v.especie === e),
  }));

  return (
    <form method="get" action="/reportes" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
      <input type="hidden" name="tab" value={tab} />
      {aplica.mascota && (
        <label className={ETIQUETA}>
          Mascota
          <select name="mascota" defaultValue={filtros.mascotaId ?? ""} className={CAMPO}>
            <option value="">Todas</option>
            {mascotas.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre}
              </option>
            ))}
          </select>
        </label>
      )}
      {aplica.vacuna && (
        <label className={ETIQUETA}>
          Vacuna
          <select name="vacuna" defaultValue={filtros.vacunaId ?? ""} className={CAMPO}>
            <option value="">Todas</option>
            {porEspecie.map((g) =>
              g.vacunas.length === 0 ? null : (
                <optgroup key={g.especie} label={ETIQUETA_ESPECIE[g.especie]}>
                  {g.vacunas.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nombre}
                    </option>
                  ))}
                </optgroup>
              ),
            )}
          </select>
        </label>
      )}
      {aplica.fechas && (
        <>
          <label className={ETIQUETA}>
            Aplicada desde
            <input type="date" name="desde" defaultValue={filtros.desde ?? ""} className={CAMPO} />
          </label>
          <label className={ETIQUETA}>
            Hasta
            <input type="date" name="hasta" defaultValue={filtros.hasta ?? ""} className={CAMPO} />
          </label>
        </>
      )}
      {aplica.dias && (
        <label className={ETIQUETA}>
          Periodo
          <select name="dias" defaultValue={String(dias)} className={CAMPO}>
            {OPCIONES_DIAS.map((d) => (
              <option key={d} value={d}>
                Próximos {d} días
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
        <button type="submit" className={`${clasesBoton("primario")} flex-1`}>
          Aplicar
        </button>
        <Link href={`/reportes?tab=${tab}`} className={clasesBoton("secundario")}>
          Limpiar
        </Link>
      </div>
    </form>
  );
}
