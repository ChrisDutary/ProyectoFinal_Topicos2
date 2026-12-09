/** Barra de % de cumplimiento del esquema obligatorio (HU-14). */
export function BarraCumplimiento({ porcentaje }: { porcentaje: number }) {
  const color = porcentaje >= 100 ? "bg-emerald-500" : porcentaje >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between">
        <span id="etiqueta-cumplimiento" className="text-sm font-medium text-slate-800">
          Cumplimiento de vacunas esenciales
        </span>
        <span className="text-2xl font-bold text-slate-900">{porcentaje}%</span>
      </div>
      <div
        role="progressbar"
        aria-labelledby="etiqueta-cumplimiento"
        aria-valuenow={porcentaje}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-3 overflow-hidden rounded-full bg-slate-200"
      >
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${porcentaje}%` }} />
      </div>
    </div>
  );
}
