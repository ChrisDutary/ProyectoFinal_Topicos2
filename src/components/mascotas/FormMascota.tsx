"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { EstadoFormulario } from "@/acciones/tipos";
import { Campo, MensajeError, clasesBoton, clasesInput, idsDescripcion } from "@/components/ui";
import { useFormularioAccion } from "@/components/layout/useFormularioAccion";
import { valorInicial } from "@/lib/ui/formulario";
import { ACCEPT_FOTO } from "@/lib/validacion/foto";
import type { Mascota } from "@/types/dominio";
import { EMOJI_ESPECIE } from "./AvatarMascota";

type Props = {
  /** `crearMascota` o `actualizarMascota.bind(null, id)`. */
  accion: (prev: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;
  /** Fecha de hoy (America/Panama) calculada en el servidor: tope del date picker. */
  hoy: string;
  /** Solo en edición. */
  mascota?: Mascota;
  /** URL firmada de la foto actual (edición). */
  fotoActualUrl?: string | null;
  /** Hay vacunas registradas → no se puede cambiar la especie. */
  especieBloqueada?: boolean;
};

/** Formulario de crear / editar mascota (HU-04, HU-06). */
export function FormMascota({ accion, hoy, mascota, fotoActualUrl, especieBloqueada = false }: Props) {
  const [estado, enviar, pendiente] = useFormularioAccion(accion);
  const v = (campo: string, original?: string | number | null) =>
    valorInicial(estado.valores, campo, original);
  const err = (campo: string) => estado.errores?.[campo]?.[0];
  const editando = !!mascota;

  return (
    <form
      key={estado.intento}
      action={enviar}
      noValidate
      className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
    >
      <MensajeError>{estado.mensaje}</MensajeError>

      <Campo id="nombre" etiqueta="Nombre" error={err("nombre")}>
        <input
          id="nombre"
          name="nombre"
          type="text"
          required
          maxLength={60}
          autoComplete="off"
          autoFocus={!editando}
          defaultValue={v("nombre", mascota?.nombre)}
          aria-invalid={!!err("nombre")}
          aria-describedby={idsDescripcion("nombre", false, !!err("nombre"))}
          className={clasesInput(!!err("nombre"))}
        />
      </Campo>

      <fieldset className="space-y-1" aria-describedby={err("especie") ? "especie-error" : undefined}>
        <legend className="text-sm font-medium text-slate-800">Especie</legend>
        <div className="flex gap-3">
          {(["perro", "gato"] as const).map((e) => (
            <label
              key={e}
              className="flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm has-checked:border-emerald-500 has-checked:bg-emerald-50 has-focus-visible:outline-2 has-focus-visible:outline-emerald-600 has-disabled:cursor-not-allowed has-disabled:opacity-60"
            >
              <input
                type="radio"
                name="especie"
                value={e}
                required
                defaultChecked={v("especie", mascota?.especie ?? "perro") === e}
                disabled={especieBloqueada && mascota?.especie !== e}
                className="accent-emerald-600"
              />
              <span aria-hidden>{EMOJI_ESPECIE[e]}</span>
              {e === "perro" ? "Perro" : "Gato"}
            </label>
          ))}
        </div>
        {especieBloqueada && (
          <p className="text-xs text-slate-600">
            No se puede cambiar la especie porque ya tiene vacunas registradas.
          </p>
        )}
        {err("especie") && (
          <p id="especie-error" className="text-sm text-red-700">
            {err("especie")}
          </p>
        )}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="fecha_nacimiento" etiqueta="Fecha de nacimiento" error={err("fecha_nacimiento")}>
          <input
            id="fecha_nacimiento"
            name="fecha_nacimiento"
            type="date"
            required
            max={hoy}
            defaultValue={v("fecha_nacimiento", mascota?.fecha_nacimiento)}
            aria-invalid={!!err("fecha_nacimiento")}
            aria-describedby={idsDescripcion("fecha_nacimiento", false, !!err("fecha_nacimiento"))}
            className={clasesInput(!!err("fecha_nacimiento"))}
          />
        </Campo>
        <Campo id="raza" etiqueta="Raza" opcional error={err("raza")}>
          <input
            id="raza"
            name="raza"
            type="text"
            maxLength={60}
            defaultValue={v("raza", mascota?.raza)}
            aria-invalid={!!err("raza")}
            aria-describedby={idsDescripcion("raza", false, !!err("raza"))}
            className={clasesInput(!!err("raza"))}
          />
        </Campo>
        <Campo id="peso_kg" etiqueta="Peso (kg)" opcional ayuda="Ejemplo: 4,5" error={err("peso_kg")}>
          <input
            id="peso_kg"
            name="peso_kg"
            type="text"
            inputMode="decimal"
            defaultValue={v("peso_kg", mascota?.peso_kg)}
            aria-invalid={!!err("peso_kg")}
            aria-describedby={idsDescripcion("peso_kg", true, !!err("peso_kg"))}
            className={clasesInput(!!err("peso_kg"))}
          />
        </Campo>
      </div>

      <CampoFoto
        error={err("foto")}
        fotoActualUrl={fotoActualUrl}
        nombre={mascota?.nombre}
        quitarMarcado={v("quitar_foto") === "on"}
        avisoReelegir={!!estado.traiaFoto && !!estado.mensaje}
      />

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Link href={editando ? `/mascotas/${mascota.id}` : "/mascotas"} className={clasesBoton("secundario")}>
          Cancelar
        </Link>
        <button type="submit" className={clasesBoton("primario")} disabled={pendiente}>
          {pendiente ? "Guardando…" : editando ? "Guardar cambios" : "Registrar mascota"}
        </button>
      </div>
    </form>
  );
}

/** Foto opcional con vista previa local y, en edición, opción de quitarla. */
function CampoFoto({
  error,
  fotoActualUrl,
  nombre,
  quitarMarcado,
  avisoReelegir,
}: {
  error?: string;
  fotoActualUrl?: string | null;
  nombre?: string;
  quitarMarcado: boolean;
  avisoReelegir: boolean;
}) {
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const [quitar, setQuitar] = useState(quitarMarcado);

  // Libera la URL temporal de la vista previa al cambiarla o desmontar.
  useEffect(() => {
    return () => {
      if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
    };
  }, [vistaPrevia]);

  const mostrada = vistaPrevia ?? (quitar ? null : fotoActualUrl ?? null);
  const ayuda = avisoReelegir
    ? "JPG, PNG o WEBP de hasta 2 MB. Vuelve a seleccionar la foto: por seguridad el navegador no la conserva."
    : "JPG, PNG o WEBP de hasta 2 MB.";

  return (
    <Campo id="foto" etiqueta="Foto" opcional ayuda={ayuda} error={error}>
      <div className="flex items-center gap-4">
        {mostrada ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mostrada}
            alt={vistaPrevia ? "Vista previa de la foto elegida" : `Foto actual de ${nombre ?? "la mascota"}`}
            className="size-20 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
          />
        ) : (
          <span
            className="flex size-20 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-500"
            aria-hidden
          >
            Sin foto
          </span>
        )}
        <input
          id="foto"
          name="foto"
          type="file"
          accept={ACCEPT_FOTO}
          aria-invalid={!!error}
          aria-describedby={idsDescripcion("foto", true, !!error)}
          onChange={(e) => {
            const archivo = e.target.files?.[0];
            setVistaPrevia(archivo ? URL.createObjectURL(archivo) : null);
          }}
          className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-emerald-800 hover:file:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-emerald-600"
        />
      </div>
      {fotoActualUrl !== undefined && fotoActualUrl !== null && (
        <label className="mt-2 flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="quitar_foto"
            checked={quitar}
            onChange={(e) => setQuitar(e.target.checked)}
            className="size-4 accent-emerald-600"
          />
          Quitar la foto actual
        </label>
      )}
    </Campo>
  );
}
