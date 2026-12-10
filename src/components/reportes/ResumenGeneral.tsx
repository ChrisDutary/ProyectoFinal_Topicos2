import { Icono, type NombreIcono } from "@/components/marca";
import { formatoMoneda } from "@/components/ui";
import { DIAS_ALERTA } from "@/lib/dominio/estados";
import type { ResumenGeneral as Resumen } from "@/lib/reportes/tipos";

type Indicador = {
  etiqueta: string;
  valor: string;
  nota?: string;
  icono: NombreIcono;
  /** Color del ícono (el número y el texto quedan en tinta neutra). */
  tono: string;
};

/**
 * Resumen corto en lenguaje natural + 4 indicadores tipo "stat tile":
 * etiqueta, número grande y un ícono de color que acompaña (nunca solo color).
 */
export function ResumenGeneral({ resumen, etiquetaPeriodo }: { resumen: Resumen; etiquetaPeriodo: string }) {
  const indicadores: Indicador[] = [
    { etiqueta: "Vencidas", valor: String(resumen.vencidas), icono: "alerta", tono: "text-red-600" },
    { etiqueta: "Sin aplicar", valor: String(resumen.sinAplicar), icono: "vacuna", tono: "text-slate-500" },
    {
      etiqueta: `En ${DIAS_ALERTA} días`,
      valor: String(resumen.proximas),
      icono: "reloj",
      tono: "text-amber-600",
    },
    {
      etiqueta: "Gasto",
      valor: formatoMoneda(resumen.gasto),
      nota: etiquetaPeriodo,
      icono: "dinero",
      tono: "text-emerald-700",
    },
  ];

  return (
    <section aria-labelledby="resumen-titulo" className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 sm:p-5">
      <h2 id="resumen-titulo" className="sr-only">
        Resumen
      </h2>
      <p className="text-base leading-relaxed text-slate-800 sm:text-lg">{resumen.frase}</p>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
        {indicadores.map((i) => (
          <div key={i.etiqueta} className="min-w-0">
            <dt className="flex items-center gap-1.5 text-sm text-slate-600">
              <Icono nombre={i.icono} className={`size-4 shrink-0 ${i.tono}`} />
              {i.etiqueta}
            </dt>
            <dd className="mt-1 break-words text-xl font-semibold text-slate-900 sm:text-2xl">{i.valor}</dd>
            {i.nota && <dd className="text-xs text-slate-500">{i.nota}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}
