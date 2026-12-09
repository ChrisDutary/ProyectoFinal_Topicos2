import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

let cliente: SupabaseClient<Database> | null = null;

/**
 * Cliente de Supabase con la service_role key. SOLO servidor.
 * Omite RLS, por eso cada consulta DEBE filtrar por user_id.
 */
export function getSupabase(): SupabaseClient<Database> {
  if (cliente) return cliente;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local",
    );
  }

  cliente = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cliente;
}

export const BUCKET_FOTOS = "fotos-mascotas";
