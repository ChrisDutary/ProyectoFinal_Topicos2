import "server-only";
import { requireUserId } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase/servidor";
import { esUuid } from "@/lib/validacion/comun";
import type { CatalogoVacuna, Especie } from "@/types/dominio";
import { errorInterno } from "./errores";

/**
 * Catálogo de vacunas (datos de referencia compartidos). Aunque no tiene
 * user_id, se exige sesión para consultarlo.
 * Orden: obligatorias primero, luego por nombre.
 */
export async function listarCatalogo(especie?: Especie): Promise<CatalogoVacuna[]> {
  await requireUserId();
  let consulta = getSupabase()
    .from("catalogo_vacunas")
    .select("*")
    .order("obligatoria", { ascending: false })
    .order("nombre", { ascending: true });
  if (especie) consulta = consulta.eq("especie", especie);

  const { data, error } = await consulta;
  if (error) throw errorInterno("catalogo.listar", error);
  return data;
}

/** Vacuna del catálogo por id; null si no existe o el id no es válido. */
export async function obtenerVacunaCatalogo(id: string): Promise<CatalogoVacuna | null> {
  await requireUserId();
  if (!esUuid(id)) return null;
  const { data, error } = await getSupabase()
    .from("catalogo_vacunas")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw errorInterno("catalogo.obtener", error);
  return data;
}
