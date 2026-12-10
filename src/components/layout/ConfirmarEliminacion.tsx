"use client";

import { useId, useRef, useState, useTransition } from "react";
import type { EstadoFormulario } from "@/acciones/tipos";
import { Icono } from "@/components/marca";
import { clasesBoton } from "@/components/ui";

/**
 * Botón "Eliminar" con diálogo de confirmación nativo (<dialog>, accesible
 * con teclado y Esc). `accion` es una Server Action ya enlazada con su id,
 * p. ej. `eliminarMascota.bind(null, id)`; si tiene éxito redirige.
 */
export function ConfirmarEliminacion({
  accion,
  textoBoton = "Eliminar",
  titulo,
  descripcion,
  compacto = false,
}: {
  accion: () => Promise<EstadoFormulario>;
  textoBoton?: string;
  titulo: string;
  descripcion: string;
  compacto?: boolean;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();
  const [pendiente, iniciar] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function confirmar() {
    setError(null);
    iniciar(async () => {
      const r = await accion();
      if (r && !r.ok) setError(r.mensaje ?? "No se pudo eliminar.");
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogo.current?.showModal()}
        className={
          compacto
            ? "inline-flex items-center gap-1 rounded px-1 text-sm font-medium text-red-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-red-600"
            : clasesBoton("peligro")
        }
      >
        <Icono nombre="eliminar" className="size-4" />
        {textoBoton}
      </button>
      <dialog
        ref={dialogo}
        aria-labelledby={idTitulo}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl p-0 shadow-xl backdrop:bg-slate-900/50"
      >
        <div className="space-y-3 p-5">
          <h2 id={idTitulo} className="text-lg font-semibold text-slate-900">
            {titulo}
          </h2>
          <p className="text-sm text-slate-700">{descripcion}</p>
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              className={clasesBoton("secundario")}
              onClick={() => dialogo.current?.close()}
              disabled={pendiente}
            >
              Cancelar
            </button>
            <button type="button" className={clasesBoton("peligro")} onClick={confirmar} disabled={pendiente}>
              {pendiente ? "Eliminando…" : "Sí, eliminar"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
