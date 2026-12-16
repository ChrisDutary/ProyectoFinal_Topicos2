import { Esqueleto } from "@/components/ui";

/** Esqueleto de carga de la página Inicio. */
export function EsqueletoInicio() {
  return (
    <div className="space-y-8" role="status" aria-label="Cargando inicio">
      <div className="space-y-3">
        <Esqueleto className="h-8 w-48" />
        <Esqueleto className="h-9 w-64 max-w-full rounded-2xl" />
      </div>
      <div className="space-y-2">
        <Esqueleto className="h-6 w-32" />
        <Esqueleto className="h-20 w-full rounded-2xl" />
        <Esqueleto className="h-20 w-full rounded-2xl" />
      </div>
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 3 }, (_, i) => (
          <Esqueleto key={i} className="h-44 w-[72%] max-w-64 shrink-0 rounded-2xl sm:w-48" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Esqueleto key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
