-- =====================================================================
-- ProyectoFinal_Topicos2 · App de Control de Vacunas para Mascotas
-- Migración 0001: esquema inicial + datos semilla del catálogo
-- Ejecutar en Supabase → SQL Editor (una sola vez).
--
-- Modelo de seguridad: TODO el acceso a datos ocurre desde el servidor
-- de Next.js con la service_role key, filtrando SIEMPRE por el userId
-- de Clerk. RLS queda ACTIVADO y SIN políticas: así la anon key (si se
-- filtrara) no puede leer ni escribir nada. La service_role lo omite.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Función utilitaria: mantener updated_at
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 1. Catálogo de vacunas (datos de referencia, iguales para todos)
-- ---------------------------------------------------------------------
create table public.catalogo_vacunas (
  id                        uuid primary key default gen_random_uuid(),
  codigo                    text not null unique,              -- clave estable para semilla y código
  nombre                    text not null,
  especie                   text not null check (especie in ('perro', 'gato')),
  edad_minima_semanas       smallint not null check (edad_minima_semanas >= 0),
  dosis_iniciales           smallint not null default 1 check (dosis_iniciales between 1 and 5),
  intervalo_inicial_semanas smallint check (intervalo_inicial_semanas > 0), -- entre dosis de la serie inicial
  intervalo_refuerzo_meses  smallint not null check (intervalo_refuerzo_meses > 0),
  obligatoria               boolean not null default false,    -- true = esencial (core); false = opcional
  enfermedad_que_previene   text not null,
  descripcion               text not null,
  created_at                timestamptz not null default now(),
  unique (nombre, especie),
  -- si hay serie inicial (>1 dosis) debe existir el intervalo entre dosis
  check (dosis_iniciales = 1 or intervalo_inicial_semanas is not null)
);

-- ---------------------------------------------------------------------
-- 2. Mascotas (cada fila pertenece a un usuario de Clerk)
-- ---------------------------------------------------------------------
create table public.mascotas (
  id               uuid primary key default gen_random_uuid(),
  user_id          text not null,                               -- userId de Clerk (user_xxx)
  nombre           text not null check (char_length(nombre) between 1 and 60),
  especie          text not null check (especie in ('perro', 'gato')),
  raza             text check (char_length(raza) <= 60),
  fecha_nacimiento date not null,
  peso_kg          numeric(5, 2) check (peso_kg > 0 and peso_kg < 200),
  foto_path        text,                                        -- ruta en Storage (opcional)
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index mascotas_user_id_idx on public.mascotas (user_id);

create trigger mascotas_set_updated_at
  before update on public.mascotas
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. Vacunas aplicadas
--    user_id se duplica aquí a propósito: permite filtrar y hacer
--    reportes por usuario sin JOIN y refuerza el aislamiento de datos.
--    proxima_fecha la calcula SIEMPRE el servidor (lib/dominio/fechas.ts).
-- ---------------------------------------------------------------------
create table public.vacunas_aplicadas (
  id               uuid primary key default gen_random_uuid(),
  user_id          text not null,
  mascota_id       uuid not null references public.mascotas (id) on delete cascade,
  vacuna_id        uuid not null references public.catalogo_vacunas (id) on delete restrict,
  fecha_aplicacion date not null,
  proxima_fecha    date not null,
  veterinario      text check (char_length(veterinario) <= 100),   -- veterinario o clínica
  lote             text check (char_length(lote) <= 50),
  costo            numeric(10, 2) check (costo >= 0),
  observaciones    text check (char_length(observaciones) <= 500),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (proxima_fecha > fecha_aplicacion)
);

create index vacunas_aplicadas_user_proxima_idx on public.vacunas_aplicadas (user_id, proxima_fecha);
create index vacunas_aplicadas_mascota_fecha_idx on public.vacunas_aplicadas (mascota_id, fecha_aplicacion desc);
create index vacunas_aplicadas_vacuna_idx on public.vacunas_aplicadas (vacuna_id);

create trigger vacunas_aplicadas_set_updated_at
  before update on public.vacunas_aplicadas
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 4. Seguridad: RLS activado sin políticas (solo service_role accede)
-- ---------------------------------------------------------------------
alter table public.catalogo_vacunas  enable row level security;
alter table public.mascotas          enable row level security;
alter table public.vacunas_aplicadas enable row level security;

-- ---------------------------------------------------------------------
-- 5. Storage: bucket privado para fotos de mascotas (opcional)
--    Las imágenes se muestran con URLs firmadas generadas en el servidor.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos-mascotas', 'fotos-mascotas', false, 2097152,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 6. Datos semilla: catálogo de vacunas (INFORMACIÓN REFERENCIAL)
--    Basado en esquemas generales (p. ej. guías WSAVA). Los intervalos
--    reales los define el médico veterinario.
-- ---------------------------------------------------------------------
insert into public.catalogo_vacunas
  (codigo, nombre, especie, edad_minima_semanas, dosis_iniciales,
   intervalo_inicial_semanas, intervalo_refuerzo_meses, obligatoria,
   enfermedad_que_previene, descripcion)
values
  -- ----------------------------- PERROS -----------------------------
  ('perro_dhpp', 'Polivalente DHPP', 'perro', 6, 3, 3, 12, true,
   'Moquillo, hepatitis infecciosa, parvovirus y parainfluenza',
   'Vacuna esencial combinada. Serie inicial de cachorro cada 3–4 semanas hasta las 16 semanas y luego refuerzo periódico.'),

  ('perro_rabia', 'Antirrábica', 'perro', 12, 1, null, 12, true,
   'Rabia',
   'Vacuna esencial y generalmente exigida por ley y para viajar. Una dosis inicial y refuerzo anual.'),

  ('perro_lepto', 'Leptospirosis', 'perro', 8, 2, 3, 12, false,
   'Leptospirosis (zoonosis bacteriana)',
   'Muy recomendada en zonas tropicales y húmedas. Dos dosis iniciales separadas 2–4 semanas y refuerzo anual.'),

  ('perro_bordetella', 'Bordetella (tos de las perreras)', 'perro', 8, 1, null, 12, false,
   'Traqueobronquitis infecciosa canina',
   'Opcional; recomendada si la mascota va a guarderías, peluquerías o convive con muchos perros.'),

  ('perro_corona', 'Coronavirus canino', 'perro', 6, 2, 3, 12, false,
   'Coronavirus entérico canino',
   'Opcional; protege contra una enfermedad gastrointestinal generalmente leve en cachorros.'),

  ('perro_influenza', 'Influenza canina', 'perro', 8, 2, 3, 12, false,
   'Influenza canina (H3N2 / H3N8)',
   'Opcional; según riesgo de exposición y recomendación del veterinario.'),

  -- ------------------------------ GATOS -----------------------------
  ('gato_fvrcp', 'Triple felina FVRCP', 'gato', 6, 3, 3, 12, true,
   'Rinotraqueítis, calicivirus y panleucopenia felina',
   'Vacuna esencial combinada. Serie inicial de gatito cada 3–4 semanas hasta las 16 semanas y luego refuerzo periódico.'),

  ('gato_rabia', 'Antirrábica felina', 'gato', 12, 1, null, 12, true,
   'Rabia',
   'Vacuna esencial y generalmente exigida para viajar. Una dosis inicial y refuerzo anual.'),

  ('gato_felv', 'Leucemia felina (FeLV)', 'gato', 8, 2, 3, 12, false,
   'Virus de la leucemia felina',
   'Recomendada para gatitos y gatos con acceso al exterior o que conviven con otros gatos.'),

  ('gato_clamidia', 'Clamidiosis felina', 'gato', 9, 2, 3, 12, false,
   'Chlamydia felis (conjuntivitis)',
   'Opcional; útil en hogares con varios gatos o criaderos.');
