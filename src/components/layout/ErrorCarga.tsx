"use client";

import { Icono } from "@/components/marca";
import { Boton, BotonEnlace, Tarjeta } from "@/components/ui";

/** Contenido de los `error.tsx`: error inesperado al cargar datos. */
export function ErrorCarga({ retry }: { retry: () => void }) {
  return (
    <Tarjeta className="space-y-3 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
        <Icono nombre="alerta" className="size-6" />
      </span>
      <h1 className="text-lg font-semibold text-slate-900">No pudimos cargar la información</h1>
      <p className="text-sm text-slate-600">Inténtalo de nuevo en unos segundos.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Boton onClick={() => retry()}>Reintentar</Boton>
        <BotonEnlace href="/dashboard" variante="secundario">
          Ir al panel
        </BotonEnlace>
      </div>
    </Tarjeta>
  );
}
