"use client";

import { useState } from "react";
import Link from "next/link";
import type { EstadoFormulario } from "@/acciones/tipos";
import { Campo, MensajeError, clasesBoton, clasesInput, formatoFecha, idsDescripcion } from "@/components/ui";
import { useFormularioAccion } from "@/components/layout/useFormularioAccion";
import { valorInicial } from "@/lib/ui/formulario";
import { describirIntervalos, vistaPreviaProximaFecha } from "@/lib/ui/vacunas";
import type { CatalogoVacuna, VacunaAplicada } from "@/types/dominio";

type Props = {
  /** `registrarVacuna` o `actualizarVacuna.bind(null, id)`. */
  accion: (prev: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;
  mascotaId: string;
  /** Catálogo YA filtrado por la especie de la mascota. */
  catalogo: CatalogoVacuna[];
  /** Aplicaciones de la mascota (para numerar la dosis en la vista previa). */
  aplicaciones: Pick<VacunaAplicada, "id" | "vacuna_id" | "fecha_aplicacion">[];
  /** Hoy (America/Panama), calculado en el servidor. */
  hoy: string;
  /** Fecha de nacimiento: mínimo del date picker. */
  fechaMinima: string;
  /** Vacuna preseleccionada (`?vacuna=<id>`). */
  vacunaInicial?: string;
  /** Solo en edición. */
  registro?: VacunaAplicada;
};

/**
 * Registrar / editar vacuna aplicada (HU-08, HU-10). Pensado para completarse
 * en menos de 1 minuto (IE-1): vacuna + fecha (hoy por defecto) y guardar;
 * los datos opcionales van al final. No hay campo de próxima fecha: la
 * vista previa es informativa y la fecha real la calcula el servidor.
 */
export function FormVacuna(props: Props) {
  const [estado, enviar, pendiente] = useFormularioAccion(props.accion);
  // El formulario se remonta (key) tras cada intento, así los valores
  // controlados se reinician desde lo enviado.
  return <Formulario key={estado.intento} {...props} estado={estado} enviar={enviar} pendiente={pendiente} />;
}

function Formulario({
  mascotaId,
  catalogo,
  aplicaciones,
  hoy,
  fechaMinima,
  vacunaInicial,
  registro,
  estado,
  enviar,
  pendiente,
}: Props & {
  estado: ReturnType<typeof useFormularioAccion>[0];
  enviar: (fd: FormData) => void;
  pendiente: boolean;
}) {
  const v = (campo: string, original?: string | number | null) =>
    valorInicial(estado.valores, campo, original);
  const err = (campo: string) => estado.errores?.[campo]?.[0];

  const inicialVacuna = v(
    "vacuna_id",
    registro?.vacuna_id ?? (catalogo.some((c) => c.id === vacunaInicial) ? vacunaInicial : ""),
  );
  const [vacunaId, setVacunaId] = useState(inicialVacuna);
  const [fecha, setFecha] = useState(v("fecha_aplicacion", registro?.fecha_aplicacion ?? hoy));

  const esenciales = catalogo.filter((c) => c.obligatoria);
  const opcionales = catalogo.filter((c) => !c.obligatoria);
  const elegida = catalogo.find((c) => c.id === vacunaId);
  const vista = elegida
    ? vistaPreviaProximaFecha({
        vacuna: elegida,
        fechaAplicacion: fecha,
        aplicaciones,
        idEditando: registro?.id,
      })
    : null;
  const tieneOpcionales = !!(registro?.veterinario || registro?.lote || registro?.costo != null || registro?.observaciones);

  return (
    <form
      action={enviar}
      noValidate
      className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
    >
      <MensajeError>{estado.mensaje}</MensajeError>
      <input type="hidden" name="mascota_id" value={mascotaId} />
      {err("mascota_id") && <p className="text-sm text-red-700">{err("mascota_id")}</p>}

      <Campo id="vacuna_id" etiqueta="Vacuna" error={err("vacuna_id")}>
        <select
          id="vacuna_id"
          name="vacuna_id"
          required
          value={vacunaId}
          onChange={(e) => setVacunaId(e.target.value)}
          aria-invalid={!!err("vacuna_id")}
          aria-describedby={idsDescripcion("vacuna_id", false, !!err("vacuna_id"))}
          className={clasesInput(!!err("vacuna_id"))}
          autoFocus={!registro && !vacunaInicial}
        >
          <option value="">Elige una vacuna…</option>
          {esenciales.length > 0 && (
            <optgroup label="Esenciales">
              {esenciales.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </optgroup>
          )}
          {opcionales.length > 0 && (
            <optgroup label="Opcionales">
              {opcionales.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </Campo>

      {elegida && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900" aria-live="polite">
          <p>
            <span className="font-medium">Previene:</span> {elegida.enfermedad_que_previene}
          </p>
          <p>
            <span className="font-medium">Esquema:</span> {describirIntervalos(elegida)}
          </p>
          {vista && (
            <p className="mt-1">
              Será la <strong>dosis {vista.numeroDosis}</strong>. Próxima fecha estimada:{" "}
              <strong>{formatoFecha(vista.proximaFecha)}</strong>{" "}
              <span className="text-emerald-800">(la calcula la app al guardar)</span>
            </p>
          )}
        </div>
      )}

      <Campo id="fecha_aplicacion" etiqueta="Fecha de aplicación" error={err("fecha_aplicacion")}>
        <input
          id="fecha_aplicacion"
          name="fecha_aplicacion"
          type="date"
          required
          min={fechaMinima}
          max={hoy}
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          aria-invalid={!!err("fecha_aplicacion")}
          aria-describedby={idsDescripcion("fecha_aplicacion", false, !!err("fecha_aplicacion"))}
          className={`${clasesInput(!!err("fecha_aplicacion"))} sm:max-w-xs`}
        />
      </Campo>

      <details
        className="group rounded-lg border border-slate-200 px-3 py-2"
        open={tieneOpcionales || ["veterinario", "lote", "costo", "observaciones"].some((c) => !!err(c) || !!estado.valores?.[c])}
      >
        <summary className="cursor-pointer select-none rounded text-sm font-medium text-slate-800 focus-visible:outline-2 focus-visible:outline-emerald-600">
          Datos opcionales <span className="font-normal text-slate-500">(veterinario, lote, costo, notas)</span>
        </summary>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Campo id="veterinario" etiqueta="Veterinario o clínica" opcional error={err("veterinario")}>
            <input
              id="veterinario"
              name="veterinario"
              type="text"
              maxLength={100}
              defaultValue={v("veterinario", registro?.veterinario)}
              aria-invalid={!!err("veterinario")}
              aria-describedby={idsDescripcion("veterinario", false, !!err("veterinario"))}
              className={clasesInput(!!err("veterinario"))}
            />
          </Campo>
          <Campo id="lote" etiqueta="Lote" opcional error={err("lote")}>
            <input
              id="lote"
              name="lote"
              type="text"
              maxLength={50}
              defaultValue={v("lote", registro?.lote)}
              aria-invalid={!!err("lote")}
              aria-describedby={idsDescripcion("lote", false, !!err("lote"))}
              className={clasesInput(!!err("lote"))}
            />
          </Campo>
          <Campo id="costo" etiqueta="Costo (B/.)" opcional ayuda="Ejemplo: 25,50" error={err("costo")}>
            <input
              id="costo"
              name="costo"
              type="text"
              inputMode="decimal"
              defaultValue={v("costo", registro?.costo)}
              aria-invalid={!!err("costo")}
              aria-describedby={idsDescripcion("costo", true, !!err("costo"))}
              className={clasesInput(!!err("costo"))}
            />
          </Campo>
          <Campo id="observaciones" etiqueta="Observaciones" opcional error={err("observaciones")} className="sm:col-span-2">
            <textarea
              id="observaciones"
              name="observaciones"
              rows={3}
              maxLength={500}
              defaultValue={v("observaciones", registro?.observaciones)}
              aria-invalid={!!err("observaciones")}
              aria-describedby={idsDescripcion("observaciones", false, !!err("observaciones"))}
              className={clasesInput(!!err("observaciones"))}
            />
          </Campo>
        </div>
      </details>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Link href={`/mascotas/${mascotaId}`} className={clasesBoton("secundario")}>
          Cancelar
        </Link>
        <button type="submit" className={clasesBoton("primario")} disabled={pendiente}>
          {pendiente ? "Guardando…" : registro ? "Guardar cambios" : "Registrar vacuna"}
        </button>
      </div>
    </form>
  );
}
