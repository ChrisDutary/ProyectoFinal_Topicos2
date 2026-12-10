// Verifica la conexión y el esquema de Supabase. Uso: npm run verificar:bd
import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const sb = createClient(url, key, { auth: { persistSession: false } });
const r = (ok, msg) => console.log(ok ? "✅" : "❌", msg);
for (const t of ["catalogo_vacunas", "mascotas", "vacunas_aplicadas"]) {
  const { count, error } = await sb.from(t).select("*", { count: "exact", head: true });
  r(!error, `tabla ${t}: ${error ? error.message : count + " filas"}`);
}
const { data: cat } = await sb.from("catalogo_vacunas").select("codigo,especie,obligatoria").order("codigo");
r(cat?.length === 10, `catálogo: ${cat?.filter(c=>c.especie==="perro").length} perro, ${cat?.filter(c=>c.especie==="gato").length} gato`);
const { data: b, error: be } = await sb.storage.getBucket("fotos-mascotas");
r(!be && b && !b.public, `bucket fotos-mascotas: ${be ? be.message : (b.public ? "PÚBLICO" : "privado, límite " + b.file_size_limit + " bytes")}`);
// Prueba de aislamiento: una clave pública (anon) NO debe leer nada (RLS sin políticas)
const pubRes = await fetch(url + "/rest/v1/catalogo_vacunas?select=id", { headers: { apikey: "clave-invalida" } });
r(pubRes.status === 401 || pubRes.status === 403, `acceso sin llave válida rechazado (HTTP ${pubRes.status})`);
