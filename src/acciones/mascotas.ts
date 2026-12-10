"use server";

import { redirect } from "next/navigation";
import { requireUserId } from "@/lib/auth";
import { hoyISO } from "@/lib/dominio/fechas";
import { erroresPorCampo, esUuid } from "@/lib/validacion/comun";
import { validarFoto } from "@/lib/validacion/foto";
import { crearEsquemaMascota, leerFormMascota, quiereQuitarFoto } from "@/lib/validacion/mascotas";
import * as servicio from "@/servicios/mascotas";
import type { EstadoFormulario } from "./tipos";
import {
  MENSAJE_REVISA,
  MENSAJE_SESION,
  estadoDesdeError,
  revalidarRutasApp,
} from "./utilidades";

/** Valida campos + foto. Devuelve los datos o un estado con errores. */
function validarFormulario(formData: FormData) {
  const resultado = crearEsquemaMascota(hoyISO()).safeParse(leerFormMascota(formData));
  const foto = validarFoto(formData.get("foto"));

  const errores = resultado.success ? {} : erroresPorCampo(resultado.error);
  if (!foto.ok) errores.foto = [foto.error];

  if (!resultado.success || !foto.ok) {
    return { estado: { ok: false, mensaje: MENSAJE_REVISA, errores } satisfies EstadoFormulario };
  }
  return { datos: resultado.data, foto: foto.archivo };
}

async function sesionValida(): Promise<boolean> {
  try {
    await requireUserId();
    return true;
  } catch {
    return false;
  }
}

/**
 * Crea una mascota. Uso: `useActionState(crearMascota, ESTADO_INICIAL)`.
 * Campos: nombre, especie, fecha_nacimiento (obligatorios); raza, peso_kg, avatar,
 * sexo ("macho"|"hembra"|""), esterilizado ("si"|"no"|""), color, microchip,
 * alergias, notas, principal (checkbox) y foto (file), todos opcionales.
 * Éxito → redirige a `/mascotas/{id}`.
 */
export async function crearMascota(
  _prev: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  if (!(await sesionValida())) return { ok: false, mensaje: MENSAJE_SESION };

  const validado = validarFormulario(formData);
  if (validado.estado) return validado.estado;

  let id: string;
  try {
    const creada = await servicio.crearMascota(validado.datos, validado.foto);
    id = creada.id;
  } catch (e) {
    return estadoDesdeError("crearMascota", e);
  }

  revalidarRutasApp();
  redirect(`/mascotas/${id}`);
}

/**
 * Edita una mascota. Uso: `useActionState(actualizarMascota.bind(null, id), ESTADO_INICIAL)`.
 * Campos: los de crear + `quitar_foto` (checkbox). Si llega `foto` reemplaza la actual.
 * Éxito → redirige a `/mascotas/{id}`.
 */
export async function actualizarMascota(
  id: string,
  _prev: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  if (!(await sesionValida())) return { ok: false, mensaje: MENSAJE_SESION };
  if (!esUuid(id)) return { ok: false, mensaje: "La mascota no existe." };

  const validado = validarFormulario(formData);
  if (validado.estado) return validado.estado;

  try {
    await servicio.actualizarMascota(id, validado.datos, {
      foto: validado.foto,
      quitarFoto: quiereQuitarFoto(formData),
    });
  } catch (e) {
    return estadoDesdeError("actualizarMascota", e);
  }

  revalidarRutasApp();
  redirect(`/mascotas/${id}`);
}

/**
 * Elimina una mascota (y sus vacunas y foto).
 * Uso: `useActionState(eliminarMascota.bind(null, id), ESTADO_INICIAL)` o
 * `await eliminarMascota(id)` dentro de `startTransition`.
 * Éxito → redirige a `/mascotas`.
 */
export async function eliminarMascota(
  id: string,
): Promise<EstadoFormulario> {
  if (!(await sesionValida())) return { ok: false, mensaje: MENSAJE_SESION };
  if (!esUuid(id)) return { ok: false, mensaje: "La mascota no existe." };

  try {
    await servicio.eliminarMascota(id);
  } catch (e) {
    return estadoDesdeError("eliminarMascota", e);
  }

  revalidarRutasApp();
  redirect("/mascotas");
}
