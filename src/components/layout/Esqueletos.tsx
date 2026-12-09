import { Esqueleto, Tarjeta } from "@/components/ui";

/** Esqueleto genérico de página: título + bloques. */
export function EsqueletoPagina({ filas = 3 }: { filas?: number }) {
  return (
    <div className="space-y-6" role="status" aria-label="Cargando">
      <div className="space-y-2">
        <Esqueleto className="h-7 w-48" />
        <Esqueleto className="h-4 w-72 max-w-full" />
      </div>
      {Array.from({ length: filas }, (_, i) => (
        <Tarjeta key={i} className="space-y-3">
          <Esqueleto className="h-5 w-40" />
          <Esqueleto className="h-4 w-full" />
          <Esqueleto className="h-4 w-2/3" />
        </Tarjeta>
      ))}
      <span className="sr-only">Cargando…</span>
    </div>
  );
}

/** Esqueleto de la grilla de tarjetas de mascotas. */
export function EsqueletoTarjetas({ cantidad = 3 }: { cantidad?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Cargando mascotas">
      {Array.from({ length: cantidad }, (_, i) => (
        <Tarjeta key={i} className="flex items-center gap-4">
          <Esqueleto className="size-16 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Esqueleto className="h-5 w-24" />
            <Esqueleto className="h-4 w-32" />
          </div>
        </Tarjeta>
      ))}
      <span className="sr-only">Cargando…</span>
    </div>
  );
}

/** Esqueleto de un formulario. */
export function EsqueletoFormulario({ campos = 4 }: { campos?: number }) {
  return (
    <Tarjeta className="max-w-2xl space-y-5" role="status" aria-label="Cargando formulario">
      {Array.from({ length: campos }, (_, i) => (
        <div key={i} className="space-y-2">
          <Esqueleto className="h-4 w-32" />
          <Esqueleto className="h-9 w-full" />
        </div>
      ))}
      <Esqueleto className="h-9 w-28" />
      <span className="sr-only">Cargando…</span>
    </Tarjeta>
  );
}
