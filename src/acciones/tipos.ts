/**
 * Estado que devuelven las Server Actions de formularios, pensado para
 * `useActionState` de React 19:
 *
 *   const [estado, accion, pendiente] = useActionState(crearMascota, ESTADO_INICIAL);
 *
 * - `ok`: true si la operación tuvo éxito (normalmente la acción redirige y
 *   este estado no llega a verse).
 * - `mensaje`: mensaje general para mostrar arriba del formulario.
 * - `errores`: errores por campo, con la clave = `name` del input.
 */
export type EstadoFormulario = {
  ok: boolean;
  mensaje?: string;
  errores?: Record<string, string[]>;
};

export const ESTADO_INICIAL: EstadoFormulario = { ok: false };
