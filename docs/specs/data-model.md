# Modelo de datos

Base de datos **PostgreSQL en Supabase**. El esquema se crea con tres migraciones en [`supabase/migrations/`](../../supabase/migrations/):

| Migración | Qué hace |
|---|---|
| `0001_esquema_inicial.sql` | Tablas, restricciones, índices, *trigger* de `updated_at`, RLS activado sin políticas, bucket privado de fotos y catálogo semilla (10 vacunas). |
| `0002_avatar_mascota.sql` | Columna `avatar` (avatar ilustrado elegido por el usuario). |
| `0003_datos_extra_mascota.sql` | Datos opcionales (`sexo`, `esterilizado`, `color`, `microchip`, `alergias`, `notas`) y `principal`, con índice único parcial: como máximo una mascota principal por usuario. |

## Diagrama entidad-relación (estado actual)

```mermaid
erDiagram
    CATALOGO_VACUNAS ||--o{ VACUNAS_APLICADAS : "se aplica como"
    MASCOTAS ||--o{ VACUNAS_APLICADAS : "recibe"

    CATALOGO_VACUNAS {
        uuid id PK
        text codigo UK "clave estable, ej. perro_rabia"
        text nombre
        text especie "perro | gato"
        smallint edad_minima_semanas
        smallint dosis_iniciales "1 a 5"
        smallint intervalo_inicial_semanas "entre dosis de la serie"
        smallint intervalo_refuerzo_meses
        boolean obligatoria "esencial u opcional"
        text enfermedad_que_previene
        text descripcion
        timestamptz created_at
    }

    MASCOTAS {
        uuid id PK
        text user_id "userId de Clerk"
        text nombre "1 a 60"
        text especie "perro | gato"
        text raza
        date fecha_nacimiento
        numeric peso_kg "0 a 200"
        text foto_path "ruta en Storage, opcional"
        text avatar "0002"
        text sexo "0003: macho | hembra"
        boolean esterilizado "0003"
        text color "0003, hasta 40"
        text microchip "0003, hasta 30"
        text alergias "0003, hasta 300"
        text notas "0003, hasta 500"
        boolean principal "0003, una por usuario"
        timestamptz created_at
        timestamptz updated_at
    }

    VACUNAS_APLICADAS {
        uuid id PK
        text user_id "duplicado a propósito"
        uuid mascota_id FK "on delete cascade"
        uuid vacuna_id FK "on delete restrict"
        date fecha_aplicacion
        date proxima_fecha "calculada en el servidor"
        text veterinario
        text lote
        numeric costo ">= 0"
        text observaciones
        timestamptz created_at
        timestamptz updated_at
    }
```

## Notas
- No hay tabla `usuarios`: los usuarios viven en **Clerk** y se referencian por `user_id` (`user_…`).
- `catalogo_vacunas` es común a todos los usuarios; `mascotas` y `vacunas_aplicadas` son privadas de cada usuario.
- **RLS activado sin políticas:** la llave pública no puede leer ni escribir nada; solo el servidor (con `service_role`)
  accede, siempre filtrando por `user_id`.
- Índices: `mascotas(user_id)`, `vacunas_aplicadas(user_id, proxima_fecha)`, `vacunas_aplicadas(mascota_id, fecha_aplicacion desc)`,
  `vacunas_aplicadas(vacuna_id)` y el único parcial `mascotas(user_id) where principal`.
- Lo que **no** se guarda en la base de datos: las necesidades de la mascota compañera, su posición en la pantalla, los
  favoritos de Cuidado y la lista semanal. Están en el `localStorage` del navegador.
- Tipos TypeScript equivalentes: [`src/types/database.ts`](../../src/types/database.ts).
