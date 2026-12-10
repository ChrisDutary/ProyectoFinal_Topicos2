// Lista las vacunas aplicadas con su próxima fecha (diagnóstico). Uso: npm run ver:vacunas
import { createClient } from "@supabase/supabase-js";
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data, error } = await sb
  .from("vacunas_aplicadas")
  .select("fecha_aplicacion, proxima_fecha, costo, veterinario, user_id, mascotas(nombre), catalogo_vacunas(nombre)")
  .order("fecha_aplicacion");
if (error) throw error;
console.table(data.map((v) => ({
  mascota: v.mascotas?.nombre, vacuna: v.catalogo_vacunas?.nombre, aplicada: v.fecha_aplicacion,
  proxima: v.proxima_fecha, costo: v.costo, veterinario: v.veterinario, usuario: v.user_id.slice(0, 12) + "…",
})));
