"use server";

import { redirect } from "next/navigation";
import { requireUserId } from "@/lib/auth";
import { hoyISO } from "@/lib/dominio/fechas";
import { erroresPorCampo, esUuid } from "@/lib/validacion/comun";
import { crearEsquemaVacuna, leerFormVacuna } from "@/lib/validacion/vacunas";
import * as servicio from "@/servicios/vacunas";
import type { EstadoFormulario } from "./tipos";
import {
  MENSAJE_REVISA,
  MENSAJE_SESION,
  estadoDesdeError,
  revalidarRutasApp,
} from "./utilidades";

async function sesionValida(): Promise<boolean> {
  try {
    await requireUserId();
    return true;
  } catch {
    return false;
  }
}

function validarFormulario(formData: FormData) {
  return crearEsquemaVacuna(hoyISO()).safeParse(leerFormVacuna(formData));
}

/**
 * Registra una vacuna aplicada. Uso: `useActionState(registrarVacuna, ESTADO_INICIAL)`.
 * Campos: mascota_id, vacuna_id, fecha_aplicacion, veterinario, lote, costo, observaciones.
 * `proxima_fecha` la calcula el servidor. Éxito → redirige a `/mascotas/{mascota_id}`.
 */
export async function registrarVacuna(
  _prev: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  if (!(await sesionValida())) return { ok: false, mensaje: MENSAJE_SESION };

  const resultado = validarFormulario(formData);
  if (!resultado.success) {
    return { ok: false, mensaje: MENSAJE_REVISA, errores: erroresPorCampo(resultado.error) };
  }

  try {
    await servicio.registrarVacunaAplicada(resultado.data);
  } catch (e) {
    return estadoDesdeError("registrarVacuna", e);
  }

  revalidarRutasApp();
  redirect(`/mascotas/${resultado.data.mascota_id}`);
}

/**
 * Edita una vacuna aplicada.
 * Uso: `useActionState(actualizarVacuna.bind(null, id), ESTADO_INICIAL)`.
 * Mismos campos que registrar. Éxito → redirige a `/mascotas/{mascota_id}`.
 */
export async function actualizarVacuna(
  id: string,
  _prev: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  if (!(await sesionValida())) return { ok: false, mensaje: MENSAJE_SESION };
  if (!esUuid(id)) return { ok: false, mensaje: "La vacuna registrada no existe." };

  const resultado = validarFormulario(formData);
  if (!resultado.success) {
    return { ok: false, mensaje: MENSAJE_REVISA, errores: erroresPorCampo(resultado.error) };
  }

  try {
    await servicio.actualizarVacunaAplicada(id, resultado.data);
  } catch (e) {
    return estadoDesdeError("actualizarVacuna", e);
  }

  revalidarRutasApp();
  redirect(`/mascotas/${resultado.data.mascota_id}`);
}

/**
 * Elimina una vacuna aplicada y recalcula la serie.
 * Uso: `useActionState(eliminarVacuna.bind(null, id), ESTADO_INICIAL)` o
 * `await eliminarVacuna(id)` en `startTransition`.
 * Éxito → redirige a `/mascotas/{mascota_id}`.
 */
export async function eliminarVacuna(
  id: string,
): Promise<EstadoFormulario> {
  if (!(await sesionValida())) return { ok: false, mensaje: MENSAJE_SESION };
  if (!esUuid(id)) return { ok: false, mensaje: "La vacuna registrada no existe." };

  let mascotaId: string;
  try {
    const borrada = await servicio.eliminarVacunaAplicada(id);
    mascotaId = borrada.mascota_id;
  } catch (e) {
    return estadoDesdeError("eliminarVacuna", e);
  }

  revalidarRutasApp();
  redirect(`/mascotas/${mascotaId}`);
}
