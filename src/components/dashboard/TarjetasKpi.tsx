import { formatoMoneda } from "@/components/ui";
import type { ResumenDashboard } from "@/types/dominio";

type Kpi = { etiqueta: string; valor: string; acento: string };

/** Tarjetas de indicadores del dashboard (server component). */
export function TarjetasKpi({ resumen }: { resumen: ResumenDashboard }) {
  const kpis: Kpi[] = [
    { etiqueta: "Mascotas", valor: String(resumen.totalMascotas), acento: "border-l-slate-400" },
    { etiqueta: "Vacunas aplicadas", valor: String(resumen.totalAplicadas), acento: "border-l-slate-400" },
    { etiqueta: "Al día", valor: String(resumen.alDia), acento: "border-l-emerald-500" },
    { etiqueta: "Próximas (15 días)", valor: String(resumen.proximas), acento: "border-l-amber-500" },
    { etiqueta: "Vencidas", valor: String(resumen.vencidas), acento: "border-l-red-500" },
    { etiqueta: "Gasto total", valor: formatoMoneda(resumen.gastoTotal), acento: "border-l-emerald-700" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {kpis.map((k) => (
        <div
          key={k.etiqueta}
          className={`min-w-0 rounded-xl border border-l-4 border-slate-200 bg-white px-4 py-3 shadow-sm ${k.acento}`}
        >
          <dt className="text-xs font-medium text-slate-600">{k.etiqueta}</dt>
          <dd className="mt-1 break-words text-xl font-bold text-slate-900 sm:text-2xl">{k.valor}</dd>
        </div>
      ))}
    </dl>
  );
}
