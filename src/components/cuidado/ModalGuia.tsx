"use client";

import { useEffect, useRef } from "react";
import { Icono } from "@/components/marca";
import type { ElementoCuidado, Especie } from "@/lib/cuidado/tipos";
import { ChecklistSemanal } from "./ChecklistSemanal";
import { FONDO_TARJETA } from "./colores";
import { IlustracionCuidado } from "./ilustraciones";

/**
 * Detalle de una guía en un <dialog> nativo (showModal): atrapa el foco, cierra con
 * Escape, con la X o tocando el fondo. En móvil es una hoja inferior casi a pantalla
 * completa con scroll interno; en escritorio, una ventana centrada.
 */
export function ModalGuia({
  elemento,
  especie,
  hoy,
  onCerrar,
}: {
  elemento: ElementoCuidado | null;
  especie: Especie;
  hoy: string;
  onCerrar: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (elemento && dialogo && !dialogo.open) dialogo.showModal();
  }, [elemento]);

  const cerrar = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby="titulo-guia-cuidado"
      onClose={onCerrar}
      onClick={(e) => {
        // Solo el fondo (::backdrop) cae sobre el propio <dialog>: el contenido lo cubre por completo.
        if (e.target === e.currentTarget) cerrar();
      }}
      className="mx-0 mt-auto mb-0 w-full max-w-none overflow-hidden rounded-t-3xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-900/55 sm:m-auto sm:w-[calc(100%-2rem)] sm:max-w-lg sm:rounded-3xl"
    >
      {elemento && (
        <div className="relative max-h-[92dvh] overflow-y-auto overscroll-contain sm:max-h-[85dvh]">
          <button
            type="button"
            onClick={cerrar}
            aria-label="Cerrar"
            className="absolute right-3 top-3 z-10 flex size-10 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Icono nombre="cerrar" className="size-5" />
          </button>

          <div className={`${FONDO_TARJETA[elemento.color]} px-5 pt-6 pb-4`}>
            <span aria-hidden className="mx-auto mb-3 block h-1.5 w-12 rounded-full bg-slate-900/15 sm:hidden" />
            <IlustracionCuidado ilustracion={elemento.ilustracion} className="mx-auto h-32 w-auto max-w-full sm:h-36" />
          </div>

          <div className="space-y-5 px-5 pt-4 pb-6">
            <header className="space-y-1">
              <h2 id="titulo-guia-cuidado" className="text-2xl font-bold tracking-tight">
                {elemento.titulo}
              </h2>
              <p className="text-slate-600">{elemento.resumen}</p>
            </header>

            {elemento.tipo === "checklist" ? (
              <ChecklistSemanal especie={especie} hoy={hoy} />
            ) : (
              <>
                <section aria-labelledby="frecuencia-guia" className="flex items-start gap-3 rounded-2xl bg-emerald-50 px-4 py-3">
                  <Icono nombre="reloj" className="mt-0.5 size-5 shrink-0 text-emerald-700" />
                  <div>
                    <h3 id="frecuencia-guia" className="text-sm font-semibold text-emerald-900">
                      Frecuencia recomendada
                    </h3>
                    <p className="text-sm text-emerald-950">{elemento.frecuencia}</p>
                  </div>
                </section>

                <section aria-labelledby="materiales-guia" className="space-y-2">
                  <h3 id="materiales-guia" className="font-semibold">
                    Materiales
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {elemento.materiales.map((m) => (
                      <li key={m} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                        {m}
                      </li>
                    ))}
                  </ul>
                </section>

                <section aria-labelledby="pasos-guia" className="space-y-3">
                  <h3 id="pasos-guia" className="font-semibold">
                    Paso a paso
                  </h3>
                  <ol className="space-y-3">
                    {elemento.pasos.map((p, i) => (
                      <li key={p} className="flex items-start gap-3">
                        <span
                          aria-hidden
                          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800"
                        >
                          {i + 1}
                        </span>
                        <span className="min-w-0 pt-0.5 text-slate-800">{p}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                <section aria-labelledby="consejos-guia" className="space-y-2">
                  <h3 id="consejos-guia" className="font-semibold">
                    Consejos
                  </h3>
                  <ul className="space-y-2">
                    {elemento.consejos.map((c) => (
                      <li key={c} className="flex items-start gap-2 text-slate-700">
                        <Icono nombre="check" className="mt-1 size-4 shrink-0 text-emerald-600" />
                        <span className="min-w-0">{c}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            )}

            <p className="flex items-start gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900" role="note">
              <Icono nombre="info" className="mt-0.5 size-4 shrink-0 text-sky-700" />
              <span>Información general. Consulta a tu veterinario ante cualquier duda.</span>
            </p>
          </div>
        </div>
      )}
    </dialog>
  );
}
