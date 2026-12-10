/**
 * GET /api/salud → comprobación de salud (pública).
 *
 * Hace una consulta mínima a Supabase (cuenta el catálogo de vacunas, sin
 * devolver datos) para que el proyecto gratuito de Supabase registre actividad
 * y no se pause por inactividad. La visita una tarea diaria de GitHub Actions
 * (.github/workflows/mantenimiento.yml). No expone información de usuarios.
 */
import { connection } from "next/server";
import { getSupabase } from "@/lib/supabase/servidor";

const SIN_CACHE = { "Cache-Control": "no-store" };

export async function GET() {
  // Con Cache Components, sin esto la ruta se pre-renderizaría en el build.
  await connection();

  try {
    const { count, error } = await getSupabase()
      .from("catalogo_vacunas")
      .select("id", { count: "exact", head: true });
    if (error) throw error;
    return Response.json(
      { ok: true, baseDeDatos: "activa", catalogo: count ?? 0, fecha: new Date().toISOString() },
      { headers: SIN_CACHE },
    );
  } catch (e) {
    console.error("[api/salud]", e);
    return Response.json({ ok: false, baseDeDatos: "sin respuesta" }, { status: 503, headers: SIN_CACHE });
  }
}
