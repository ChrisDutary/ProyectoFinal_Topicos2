"use client";

import { Boton, BotonEnlace, Tarjeta } from "@/components/ui";

/** Contenido de los `error.tsx`: error inesperado al cargar datos. */
export function ErrorCarga({ retry }: { retry: () => void }) {
  return (
    <Tarjeta className="space-y-3 text-center">
      <p className="text-4xl" aria-hidden>
        😿
      </p>
      <h1 className="text-lg font-semibold text-slate-900">No pudimos cargar la información</h1>
      <p className="text-sm text-slate-600">Inténtalo de nuevo en unos segundos.</p>
      <div className="flex justify-center gap-2">
        <Boton onClick={() => retry()}>Reintentar</Boton>
        <BotonEnlace href="/dashboard" variante="secundario">
          Ir al panel
        </BotonEnlace>
      </div>
    </Tarjeta>
  );
}
