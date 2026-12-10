-- =====================================================================
-- Migración 0003: datos extra (opcionales) de la mascota + mascota principal
-- Ejecutar en Supabase → SQL Editor (una sola vez), después de la 0002.
--
-- Todos los campos son OPCIONALES (null = no informado). Es aditiva: la
-- versión anterior de la app sigue funcionando sin cambios.
-- `principal` marca la mascota que aparece como "compañera" flotante;
-- como máximo una por usuario (índice único parcial).
-- =====================================================================

alter table public.mascotas
  add column if not exists sexo text
    check (sexo is null or sexo in ('macho', 'hembra')),
  add column if not exists esterilizado boolean,
  add column if not exists color text
    check (color is null or char_length(color) <= 40),
  add column if not exists microchip text
    check (microchip is null or char_length(microchip) <= 30),
  add column if not exists alergias text
    check (alergias is null or char_length(alergias) <= 300),
  add column if not exists notas text
    check (notas is null or char_length(notas) <= 500),
  add column if not exists principal boolean not null default false;

create unique index if not exists mascotas_una_principal_por_usuario
  on public.mascotas (user_id) where principal;
