-- =====================================================================
-- Migración 0002: avatar ilustrado de la mascota
-- Ejecutar en Supabase → SQL Editor (una sola vez), después de la 0001.
--
-- Si el usuario no sube foto, elige un avatar ilustrado (p. ej. "perro-beagle").
-- La foto, si existe, tiene prioridad al mostrarse. Los ids válidos se
-- definen en src/lib/marca/avatares.ts (el servidor valida que coincidan
-- con la especie de la mascota).
-- =====================================================================

alter table public.mascotas
  add column if not exists avatar text
  check (avatar is null or avatar ~ '^(perro|gato)-[a-z0-9-]{2,40}$');
