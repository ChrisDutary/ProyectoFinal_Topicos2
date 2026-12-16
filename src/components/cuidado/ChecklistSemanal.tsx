"use client";

import { Icono } from "@/components/marca";
import { formatoFecha } from "@/components/ui";
import {
  TAREAS_SEMANA,
  alternarTarea,
  claveChecklist,
  inicioSemana,
  parsearChecklist,
  progresoChecklist,
} from "@/lib/cuidado/checklist";
import type { Especie } from "@/lib/cuidado/tipos";
import { guardarValor, useValorGuardado } from "./almacen";

/**
 * Lista de verificación semanal de aseo. El progreso se guarda en este navegador,
 * por especie, y se reinicia solo al empezar una semana nueva (lunes).
 */
export function ChecklistSemanal({ especie, hoy }: { especie: Especie; hoy: string }) {
  const clave = claveChecklist(especie);
  const crudo = useValorGuardado(clave);
  const tareas = TAREAS_SEMANA[especie];
  const semana = inicioSemana(hoy);
  const estado = parsearChecklist(
    crudo,
    semana,
    tareas.map((t) => t.id),
  );
  const progreso = progresoChecklist(estado, tareas.length);
  const completas = estado.hechas.length;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <p className="text-slate-600">Semana del {formatoFecha(semana)}</p>
          <p className="font-semibold text-slate-900" aria-live="polite">
            {completas} de {tareas.length}
          </p>
        </div>
        <div
          className="h-2.5 overflow-hidden rounded-full bg-pink-100"
          role="progressbar"
          aria-label="Progreso de la semana"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progreso}
        >
          <div className="h-full rounded-full bg-pink-500 transition-[width]" style={{ width: `${progreso}%` }} />
        </div>
      </div>

      <ul className="space-y-2">
        {tareas.map((t) => {
          const hecha = estado.hechas.includes(t.id);
          const id = `tarea-${especie}-${t.id}`;
          return (
            <li key={t.id}>
              <label
                htmlFor={id}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-3 py-3 transition-colors ${
                  hecha ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={hecha}
                  onChange={() => guardarValor(clave, JSON.stringify(alternarTarea(estado, t.id)))}
                  className="mt-0.5 size-5 shrink-0 accent-emerald-600"
                />
                <span className="min-w-0">
                  <span className={`block font-medium ${hecha ? "text-emerald-900 line-through decoration-emerald-400" : "text-slate-900"}`}>
                    {t.texto}
                  </span>
                  <span className="block text-sm text-slate-600">{t.detalle}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      {completas === tareas.length && (
        <p className="flex items-start gap-2 rounded-2xl bg-emerald-50 px-3 py-3 text-sm text-emerald-900" role="status">
          <Icono nombre="check" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
          <span>Semana completa. Buen trabajo cuidando a tu {especie}.</span>
        </p>
      )}

      <button
        type="button"
        onClick={() => guardarValor(clave, null)}
        disabled={completas === 0}
        className="w-full rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Reiniciar semana
      </button>
    </div>
  );
}
