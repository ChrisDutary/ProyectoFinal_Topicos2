# Arquitectura · VacuPet

Documento técnico: cómo está organizada la aplicación, cómo fluyen los datos, por qué se tomaron las
decisiones de diseño y cuáles son las reglas de negocio.

![Arquitectura final de alto nivel](img/arquitectura-final.png)

> La arquitectura original de la Etapa 2 y lo que cambió están en [specs/architecture.md](specs/architecture.md). El modelo de datos actualizado con las migraciones `0002` y `0003` está en [specs/data-model.md](specs/data-model.md).

---

## 1. Visión general

VacuPet es **una sola aplicación Next.js 16** (App Router) desplegada en **Vercel**. El mismo proyecto
contiene la interfaz (React Server Components + componentes cliente) y la lógica del servidor
(Server Actions). Se apoya en dos servicios externos:

- **Clerk**: registro, inicio de sesión y sesiones. Entrega el `userId` de cada petición.
- **Supabase**: PostgreSQL (3 tablas) y Storage (bucket privado de fotos).

El navegador **solo** habla con Next.js (y con Clerk para el inicio de sesión). Nunca con Supabase.

## 2. Arquitectura en capas

```
┌──────────────────────────────────────────────────────────────┐
│ UI  · src/app/(app)/**, src/components/**                    │  Páginas (Server Components) y
│                                                              │  formularios/gráficos (Client Components)
├──────────────────────────────────────────────────────────────┤
│ Server Actions · src/acciones/**                             │  "use server": requireUserId + zod
├──────────────────────────────────────────────────────────────┤
│ Servicios · src/servicios/**                                 │  Consultas Supabase, SIEMPRE con user_id
├──────────────────────────────────────────────────────────────┤
│ Supabase · src/lib/supabase/servidor.ts (server-only)        │  Cliente con llave de servidor
└──────────────────────────────────────────────────────────────┘
        ▲ usan ▲
┌──────────────────────────────────────────────────────────────┐
│ Dominio puro · src/lib/dominio/** (+ *.test.ts)              │  Fechas, estados, esquema, reportes.
│                                                              │  Sin E/S, sin Next, sin Supabase.
└──────────────────────────────────────────────────────────────┘
```

| Capa | Responsabilidad | Reglas |
|---|---|---|
| **UI** | Mostrar datos y capturar entradas. Las páginas leen datos llamando a servicios desde el servidor. | No contiene reglas de negocio ni llaves. Los componentes cliente solo reciben datos ya calculados. |
| **Server Actions** | Puerta de entrada de las mutaciones (crear, editar, borrar). | Primero `requireUserId()`, luego validación zod (`src/lib/validacion/`), luego servicio, luego `revalidatePath`. |
| **Servicios** | Acceso a datos y orquestación (p. ej. recalcular la serie de una vacuna). | Reciben el `userId` y filtran **toda** consulta por `user_id`. Usan el dominio para los cálculos. |
| **Cliente Supabase** | Conexión a la base con la llave de servidor. | Archivo marcado `server-only`: si se importa desde el cliente, la compilación falla. |
| **Dominio** | Reglas de negocio como funciones puras sobre fechas `YYYY-MM-DD`. | 100 % probadas con Vitest; no dependen de la hora del sistema (reciben `hoy`). |

`src/proxy.ts` (el "middleware" en Next 16) protege con Clerk todas las rutas excepto `/`, `/sign-in`
y `/sign-up`.

## 3. Diagrama de componentes

```mermaid
flowchart LR
    U["Dueño de la mascota<br/>(navegador / celular)"]

    subgraph Vercel["Next.js 16 en Vercel"]
        P["proxy.ts<br/>(Clerk protege rutas)"]
        subgraph UI["Interfaz (React + Tailwind)"]
            UI1["Mascotas"]
            UI2["Vacunas"]
            UI3["Esquema recomendado"]
            UI4["Calendario y alertas"]
            UI5["Reportes + Recharts"]
            UI6["Dashboard"]
            UI7["PDF (@react-pdf)"]
        end
        subgraph SRV["Servidor"]
            A["Server Actions<br/>requireUserId + zod"]
            S["Servicios<br/>filtran por user_id"]
            D["Dominio puro<br/>fechas · estados · esquema · reportes"]
            C["Cliente Supabase<br/>(server-only)"]
        end
    end

    CL["Clerk<br/>(autenticación)"]
    subgraph SB["Supabase"]
        DB[("PostgreSQL<br/>RLS sin políticas")]
        ST[("Storage<br/>fotos-mascotas (privado)")]
    end

    U -- HTTPS --> P --> UI
    U -. "inicio de sesión" .-> CL
    P -. "valida sesión" .-> CL
    UI -- "formularios" --> A
    UI -- "lectura en Server Components" --> S
    A --> S
    S --> D
    S --> C
    C --> DB
    C --> ST
```

## 4. Modelo de datos (entidad-relación)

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
        boolean obligatoria "esencial o opcional"
        text enfermedad_que_previene
        text descripcion
        timestamptz created_at
    }

    MASCOTAS {
        uuid id PK
        text user_id "userId de Clerk"
        text nombre
        text especie "perro | gato"
        text raza
        date fecha_nacimiento
        numeric peso_kg
        text foto_path "ruta en Storage, opcional"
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
        numeric costo
        text observaciones
        timestamptz created_at
        timestamptz updated_at
    }
```

Notas:

- No hay tabla `usuarios`: los usuarios viven en Clerk y se referencian por `user_id` (texto `user_…`).
- `catalogo_vacunas` es común a todos los usuarios (datos semilla de la migración).
- Restricciones en BD como segunda línea de defensa: `especie in ('perro','gato')`, longitudes máximas,
  `peso_kg` entre 0 y 200, `costo >= 0`, `proxima_fecha > fecha_aplicacion`.
- Índices: `mascotas(user_id)`, `vacunas_aplicadas(user_id, proxima_fecha)` (alertas y reportes),
  `vacunas_aplicadas(mascota_id, fecha_aplicacion desc)` (historial) y `vacunas_aplicadas(vacuna_id)`.
- Un *trigger* mantiene `updated_at`.

## 5. Secuencia: registrar una vacuna

Al crear (o editar o borrar) una aplicación, el servidor **recalcula toda la serie** de esa vacuna para
esa mascota, porque la próxima fecha de cada dosis depende de su número de dosis (serie inicial o
refuerzo) y una dosis registrada "en medio" cambia la numeración de las siguientes.

```mermaid
sequenceDiagram
    autonumber
    actor U as Dueño
    participant F as Formulario (cliente)
    participant A as Server Action<br/>crearVacuna
    participant CK as Clerk
    participant Z as zod
    participant S as Servicio vacunas
    participant D as Dominio (fechas.ts)
    participant DB as Supabase

    U->>F: Elige vacuna, fecha, veterinario, lote, costo
    F->>A: envía FormData
    A->>CK: requireUserId()
    CK-->>A: userId (o error "No autenticado")
    A->>Z: validar entrada
    Z-->>A: datos válidos (o errores por campo)
    A->>S: registrar(userId, datos)
    S->>DB: mascota where id = mascota_id and user_id = userId
    DB-->>S: mascota (si no existe → error)
    S->>DB: catálogo where id = vacuna_id and especie = mascota.especie
    DB-->>S: regla (dosis_iniciales, intervalos)
    S->>DB: insert vacunas_aplicadas (user_id, ...)
    S->>DB: aplicaciones de esa vacuna para esa mascota (user_id = userId)
    DB-->>S: lista de aplicaciones
    S->>D: recalcularSerie(aplicaciones, regla)
    D-->>S: [{id, numeroDosis, proxima_fecha}]
    S->>DB: update proxima_fecha de cada aplicación (filtrando user_id)
    S-->>A: ok
    A->>A: revalidatePath(mascota, calendario, dashboard)
    A-->>F: resultado
    F-->>U: Historial actualizado con la próxima fecha
```

### Cálculo del estado al mostrar

El estado **no se guarda**: depende de "hoy", así que se calcula al leer.

```mermaid
sequenceDiagram
    autonumber
    participant P as Página (Server Component)
    participant S as Servicio
    participant DB as Supabase
    participant E as Dominio (estados.ts)

    P->>S: listar aplicaciones (userId)
    S->>DB: select ... where user_id = userId
    DB-->>S: aplicaciones con nombres (JOIN)
    S-->>P: VacunaAplicadaDetalle[]
    P->>E: ultimasAplicaciones() + conEstado(hoy)
    E-->>P: estado (al_dia / proxima / vencida) y diasRestantes
    P->>E: alertas(hoy)
    E-->>P: próximas y vencidas ordenadas por fecha
```

## 6. Decisiones de diseño

| # | Decisión | Justificación | Alternativa descartada |
|---|---|---|---|
| 1 | **Acceso a datos solo desde el servidor** con la llave `service_role`, filtrando siempre por el `userId` de Clerk. | El navegador nunca recibe una llave de base de datos; el aislamiento entre usuarios queda en un solo patrón fácil de revisar (`requireUserId` + `.eq("user_id", userId)`). | Supabase desde el cliente con RLS por JWT de Clerk: más piezas (integración de JWT, políticas por tabla) y más difícil de depurar. |
| 2 | **RLS activado sin políticas.** | Defensa en profundidad: si la llave `anon` se filtrara, no permite leer ni escribir nada. La `service_role` lo omite. | Desactivar RLS: cualquier llave pública daría acceso total. |
| 3 | **`proxima_fecha` calculada en el servidor y guardada** en la tabla. | Reportes de próximas/vencidas y alertas son consultas simples con índice `(user_id, proxima_fecha)`; el usuario nunca la escribe (indicador "100 % automática"). | Calcularla en cada lectura: consultas más complejas; o en el cliente: manipulable. |
| 4 | **Serie inicial modelada en el catálogo** (`dosis_iniciales`, `intervalo_inicial_semanas`). | Cachorros y gatitos reciben 2–3 dosis separadas semanas antes del refuerzo anual; con solo "intervalo de refuerzo" las fechas serían incorrectas. | Un único intervalo por vacuna. |
| 5 | **Recalcular toda la serie** al crear/editar/borrar. | Registrar una dosis antigua o corregir una fecha cambia el número de dosis de las siguientes; recalcular todo garantiza consistencia. | Calcular solo la nueva fila: deja fechas desactualizadas. |
| 6 | **Estado calculado al leer**, no guardado. | Depende de la fecha actual; guardarlo exigiría un proceso diario. | Columna `estado` + cron. |
| 7 | **`user_id` duplicado** en `vacunas_aplicadas`. | Filtrar y reportar por usuario sin JOIN y reforzar el aislamiento (toda consulta lleva su propio filtro). | Filtrar siempre vía JOIN con `mascotas`. |
| 8 | **Lógica de negocio en funciones puras** (`src/lib/dominio`) con TDD. | Se prueba sin base de datos ni red; la cobertura alimenta SonarCloud; reutilizable en UI, reportes y PDF. | Lógica dentro de componentes o consultas SQL. |
| 9 | **Fechas como texto `YYYY-MM-DD`** y funciones propias; "hoy" en `America/Panama`. | Evita desfaces de zona horaria con `Date`; solo se suman meses/semanas y se restan días, no justifica `date-fns`. | `date-fns` / `dayjs`. |
| 10 | **Fotos opcionales en bucket privado** (2 MB, jpg/png/webp) con URLs firmadas. | Las fotos de los usuarios no quedan públicas; el límite y los tipos se imponen también en Storage. | Bucket público. |
| 11 | **Exportación solo PDF** con `@react-pdf/renderer`. | El carnet es lo que se presenta en la veterinaria o al viajar; diseño controlado con componentes React. Excel queda fuera de alcance. | `jspdf` (más bajo nivel), Excel. |
| 12 | **Validación con zod en el servidor.** | Nunca se confía en el cliente; mensajes de error por campo en español. | Solo validación HTML. |
| 13 | **Repo público + SonarCloud + GitHub Actions.** | Requisito del curso; SonarCloud es gratis para repos públicos; el CI bloquea código que no compila o no pasa pruebas. | SonarQube local. |
| 14 | **Equipo de subagentes de Claude Code** con un orquestador. | Trabajo en paralelo por carpetas, contratos fijos (tipos y firmas) y revisión centralizada; ver `BITACORA.md`. | Un solo agente secuencial. |

## 7. Reglas de negocio

> **Información referencial. Consulte a su médico veterinario.**

### 7.1 Próxima fecha (`fechas.ts`)

Para una vacuna con regla `{dosis_iniciales, intervalo_inicial_semanas, intervalo_refuerzo_meses}`:

1. Se toman todas las aplicaciones de **esa vacuna** para **esa mascota**, ordenadas por
   `fecha_aplicacion` (empate: por `id`) y se numeran 1..n.
2. Para la dosis número *k*:
   - si *k* < `dosis_iniciales` → `proxima_fecha = fecha_aplicacion + intervalo_inicial_semanas` (serie inicial);
   - si no → `proxima_fecha = fecha_aplicacion + intervalo_refuerzo_meses` (refuerzo).
3. Al sumar meses, si el día no existe en el mes destino se usa el último día del mes
   (31-ene + 1 mes = 28/29-feb).

Ejemplo, **DHPP** (3 dosis iniciales cada 3 semanas, refuerzo 12 meses):

| Dosis | Aplicada | Próxima fecha |
|---|---|---|
| 1 | 2026-01-05 | 2026-01-26 (+3 semanas) |
| 2 | 2026-01-26 | 2026-02-16 (+3 semanas) |
| 3 | 2026-02-16 | 2027-02-16 (+12 meses) |
| 4 (refuerzo) | 2027-02-20 | 2028-02-20 (+12 meses) |

### 7.2 Estado de una vacuna (`estados.ts`)

Se evalúa solo la **última** aplicación de cada par (mascota, vacuna); las anteriores ya fueron
reemplazadas y no generan alertas. Con `dias = proxima_fecha − hoy`:

| Condición | Estado | Color |
|---|---|---|
| `dias < 0` | **vencida** (`diasRestantes` negativo = días de atraso) | rojo |
| `0 ≤ dias ≤ 15` | **próxima** | amarillo |
| `dias > 15` | **al día** | verde |

`DIAS_ALERTA = 15`. Las **alertas** son las últimas aplicaciones en estado próxima o vencida, ordenadas
por `proxima_fecha` ascendente.

### 7.3 Esquema recomendado y faltantes (`esquema.ts`)

Para una mascota se recorre el catálogo de **su especie** y cada vacuna queda en una categoría:

1. **Pendiente por edad:** la mascota tiene menos de `edad_minima_semanas` y no tiene aplicaciones.
2. **Aplicada:** dosis aplicadas ≥ `dosis_iniciales` y la última **no** está vencida.
3. **Faltante** (solo obligatorias no aplicadas), con motivo:
   - `sin_aplicar` → 0 dosis;
   - `serie_incompleta` → menos dosis que `dosis_iniciales`;
   - `refuerzo_vencido` → serie completa pero la última está vencida.
4. **Opcional:** vacuna no obligatoria que no está aplicada.

Orden: obligatorias primero, luego por nombre.

### 7.4 Porcentaje de cumplimiento

```
cumplimiento = round(100 × obligatorias "aplicada" / obligatorias que NO están "pendiente por edad")
```

Si el divisor es 0 (p. ej. un cachorro demasiado joven para cualquier vacuna) el cumplimiento es **100 %**.
Las vacunas opcionales no afectan el porcentaje.

### 7.5 Reportes (`reportes.ts`)

- **Filtros:** por mascota, por vacuna y por rango de `fecha_aplicacion` (inclusivo).
- **Próximas en 30/60/90 días:** últimas aplicaciones con `proxima_fecha` entre hoy y hoy + N.
- **Vencidas:** últimas aplicaciones vencidas, las más atrasadas primero.
- **Gasto:** suma de `costo` por mascota, por mes (`YYYY-MM`) y por año; los costos vacíos se ignoran.
- **Por veterinaria:** cantidad de aplicaciones por veterinario/clínica (vacío = "Sin especificar").
- **Dashboard:** total de mascotas, total de aplicaciones, al día, próximas, vencidas (sobre las últimas
  aplicaciones) y gasto total.

## 8. Seguridad (resumen)

| Amenaza | Mitigación |
|---|---|
| Ver o modificar datos de otro usuario | `requireUserId()` + filtro `user_id = userId` en **toda** consulta, incluida la lectura por id. |
| Fuga de la llave pública de Supabase | RLS activo sin políticas: la llave `anon` no puede hacer nada. |
| Fuga de la llave de servidor | Solo existe en `.env.local` y Vercel; `server-only` impide incluirla en el bundle del cliente. |
| Entradas maliciosas o inválidas | zod en el servidor + restricciones `check` en PostgreSQL. |
| Fechas manipuladas desde el cliente | `proxima_fecha` la calcula siempre el servidor. |
| Fotos expuestas | Bucket privado + URLs firmadas de corta duración. |
| Acceso sin sesión | `proxy.ts` con Clerk protege todas las rutas privadas. |

## 9. Calidad y despliegue

- **CI** (`.github/workflows/ci.yml`): en cada push/PR a `main` → `npm ci`, lint, typecheck, pruebas con
  cobertura y, si existe `SONAR_TOKEN`, análisis en **SonarCloud** (`sonar-project.properties`).
- **Cobertura:** Vitest + v8 sobre `src/lib/**` (excluye el cliente Supabase y `auth.ts`), reporte
  `coverage/lcov.info`.
- **Despliegue:** Vercel construye y publica automáticamente cada push a `main`.
  Configuración paso a paso en [`GUIA_CONFIGURACION.md`](GUIA_CONFIGURACION.md).
