import "server-only";
import { requireUserId } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase/servidor";
import { esUuid } from "@/lib/validacion/comun";
import type { DatosMascota } from "@/lib/validacion/mascotas";
import type { Mascota } from "@/types/dominio";
import { ErrorNegocio, ErrorNoEncontrado, errorInterno } from "./errores";
import { borrarFoto, subirFoto } from "./fotos";

/** Mascotas del usuario, ordenadas por nombre. */
export async function listarMascotas(): Promise<Mascota[]> {
  const userId = await requireUserId();
  const { data, error } = await getSupabase()
    .from("mascotas")
    .select("*")
    .eq("user_id", userId)
    .order("nombre", { ascending: true });
  if (error) throw errorInterno("mascotas.listar", error);
  return data;
}

/** Mascota del usuario por id; null si no existe, no es suya o el id es inválido. */
export async function obtenerMascota(id: string): Promise<Mascota | null> {
  const userId = await requireUserId();
  if (!esUuid(id)) return null;
  const { data, error } = await getSupabase()
    .from("mascotas")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw errorInterno("mascotas.obtener", error);
  return data;
}

/**
 * Quita la marca de "compañera" (`principal`) a las mascotas del usuario,
 * excepto `exceptoId`. Se llama ANTES de marcar otra como principal para
 * respetar el índice único parcial `mascotas_una_principal_por_usuario`.
 */
async function desmarcarPrincipales(userId: string, exceptoId?: string): Promise<void> {
  let consulta = getSupabase()
    .from("mascotas")
    .update({ principal: false })
    .eq("user_id", userId)
    .eq("principal", true);
  if (exceptoId) consulta = consulta.neq("id", exceptoId);
  const { error } = await consulta;
  if (error) throw errorInterno("mascotas.desmarcarPrincipales", error);
}

/** true si el usuario aún no tiene mascotas (la primera se sugiere como compañera). */
export async function esPrimeraMascota(): Promise<boolean> {
  const userId = await requireUserId();
  const { count, error } = await getSupabase()
    .from("mascotas")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if (error) throw errorInterno("mascotas.contar", error);
  return (count ?? 0) === 0;
}

/**
 * Crea una mascota. Si `datos.principal`, antes se desmarca la compañera
 * anterior (máx. una por usuario). Si viene foto, la sube después de insertar (la ruta
 * usa el id) y guarda `foto_path`. Si la subida falla, se revierte el insert.
 */
export async function crearMascota(datos: DatosMascota, foto?: File | null): Promise<Mascota> {
  const userId = await requireUserId();
  const supabase = getSupabase();

  if (datos.principal) await desmarcarPrincipales(userId);

  const { data: creada, error } = await supabase
    .from("mascotas")
    .insert({ ...datos, user_id: userId })
    .select("*")
    .single();
  if (error) throw errorInterno("mascotas.crear", error);

  if (!foto) return creada;

  let path: string | null = null;
  try {
    path = await subirFoto(creada.id, foto);
    const { data: conFoto, error: errorFoto } = await supabase
      .from("mascotas")
      .update({ foto_path: path })
      .eq("id", creada.id)
      .eq("user_id", userId)
      .select("*")
      .single();
    if (errorFoto) throw errorInterno("mascotas.crear.foto", errorFoto);
    return conFoto;
  } catch (e) {
    // Revertir: no dejar una mascota creada "a medias" ni una foto huérfana.
    await borrarFoto(path);
    await supabase.from("mascotas").delete().eq("id", creada.id).eq("user_id", userId);
    throw e;
  }
}

export type OpcionesFotoEdicion = {
  /** Nueva foto (reemplaza la anterior). */
  foto?: File | null;
  /** true para quitar la foto actual (se ignora si viene `foto`). */
  quitarFoto?: boolean;
};

/**
 * Actualiza una mascota del usuario.
 * Reglas:
 *  - No se puede cambiar la especie si ya tiene vacunas registradas
 *    (el catálogo depende de la especie).
 *  - La nueva fecha de nacimiento no puede ser posterior a una vacuna ya aplicada.
 *  - Si `datos.principal`, las demás mascotas del usuario dejan de ser compañera.
 */
export async function actualizarMascota(
  id: string,
  datos: DatosMascota,
  opciones: OpcionesFotoEdicion = {},
): Promise<Mascota> {
  const userId = await requireUserId();
  const supabase = getSupabase();

  const actual = await obtenerMascota(id);
  if (!actual) throw new ErrorNoEncontrado("La mascota no existe.");

  if (datos.especie !== actual.especie || datos.fecha_nacimiento > actual.fecha_nacimiento) {
    const { data: vacunas, error } = await supabase
      .from("vacunas_aplicadas")
      .select("fecha_aplicacion")
      .eq("mascota_id", id)
      .eq("user_id", userId)
      .order("fecha_aplicacion", { ascending: true })
      .limit(1);
    if (error) throw errorInterno("mascotas.actualizar.verificar", error);
    const primera = vacunas[0];
    if (primera && datos.especie !== actual.especie) {
      throw new ErrorNegocio(
        "No se puede cambiar la especie porque la mascota ya tiene vacunas registradas.",
        "especie",
      );
    }
    if (primera && datos.fecha_nacimiento > primera.fecha_aplicacion) {
      throw new ErrorNegocio(
        `La fecha de nacimiento no puede ser posterior a la primera vacuna registrada (${primera.fecha_aplicacion}).`,
        "fecha_nacimiento",
      );
    }
  }

  // Antes de subir la foto, para no dejarla huérfana si esto falla.
  if (datos.principal && !actual.principal) await desmarcarPrincipales(userId, id);

  let nuevaRuta: string | null | undefined = undefined; // undefined = no cambia
  if (opciones.foto) {
    nuevaRuta = await subirFoto(id, opciones.foto);
  } else if (opciones.quitarFoto) {
    nuevaRuta = null;
  }

  const cambios = nuevaRuta === undefined ? { ...datos } : { ...datos, foto_path: nuevaRuta };
  const { data, error } = await supabase
    .from("mascotas")
    .update(cambios)
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();
  if (error) {
    if (nuevaRuta) await borrarFoto(nuevaRuta);
    throw errorInterno("mascotas.actualizar", error);
  }

  if (nuevaRuta !== undefined && actual.foto_path && actual.foto_path !== nuevaRuta) {
    await borrarFoto(actual.foto_path);
  }
  return data;
}

/**
 * Elimina una mascota del usuario (sus vacunas se borran en cascada) y su
 * foto del bucket.
 */
export async function eliminarMascota(id: string): Promise<void> {
  const userId = await requireUserId();
  const actual = await obtenerMascota(id);
  if (!actual) throw new ErrorNoEncontrado("La mascota no existe.");

  const { error } = await getSupabase()
    .from("mascotas")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw errorInterno("mascotas.eliminar", error);

  await borrarFoto(actual.foto_path);
}
