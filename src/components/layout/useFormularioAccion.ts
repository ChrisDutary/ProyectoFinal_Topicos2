"use client";

import { useActionState } from "react";
import type { EstadoFormulario } from "@/acciones/tipos";
import { traeArchivo, valoresFormulario } from "@/lib/ui/formulario";

export type EstadoConValores = EstadoFormulario & {
  /** Lo que el usuario envió en el último intento (solo texto). */
  valores?: Record<string, string>;
  /** Nº de envíos: se usa como `key` del formulario para remontarlo con lo enviado. */
  intento: number;
  /** true si el último envío llevaba una foto (hay que volver a elegirla). */
  traiaFoto?: boolean;
};

type AccionServidor = (prev: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;

/**
 * `useActionState` que además recuerda lo enviado. React 19 reinicia los
 * formularios no controlados tras la acción; remontando el <form> con
 * `key={estado.intento}` y `defaultValue` desde `estado.valores` el usuario
 * no pierde lo que escribió cuando hay errores.
 * Si la acción redirige (éxito), Next navega y este estado no se usa.
 */
export function useFormularioAccion(accion: AccionServidor) {
  return useActionState<EstadoConValores, FormData>(
    async (prev, formData) => {
      const resultado = await accion({ ok: false }, formData);
      return {
        ...(resultado ?? { ok: false }),
        valores: valoresFormulario(formData),
        traiaFoto: traeArchivo(formData, "foto"),
        intento: prev.intento + 1,
      };
    },
    { ok: false, intento: 0 },
  );
}
