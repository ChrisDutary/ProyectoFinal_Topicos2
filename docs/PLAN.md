# Plan del proyecto · ProyectoFinal_Topicos2

App web responsive de control de vacunas para mascotas.
Stack: Next.js (App Router) + TypeScript + Tailwind · Clerk · Supabase · Recharts · Vitest · Vercel · SonarCloud · GitHub Actions.

## 1. Decisiones tomadas

| Tema | Decisión | Motivo |
|---|---|---|
| Repositorio | `github.com/ChrisDutary/ProyectoFinal_Topicos2`, **público** | Requisito del curso; SonarCloud es gratis en repos públicos |
| Acceso a datos | Solo desde el servidor con `service_role`, filtrando siempre por `userId` de Clerk. RLS activo sin políticas | Simple y seguro: el navegador nunca toca la base |
| Foto de mascota | **Opcional**, bucket privado `fotos-mascotas` (máx. 2 MB, jpg/png/webp) | Pedido en el md, decidido opcional |
| Exportación | Solo **PDF** | El prompt lo limita a PDF; Excel queda fuera de alcance |
| Próxima fecha | Calculada en el servidor por una función pura y guardada en la tabla | Reportes de próximas/vencidas = consultas simples |
| Serie inicial | `dosis_iniciales` + `intervalo_inicial_semanas` en el catálogo | Cachorros/gatitos reciben 2–3 dosis antes del refuerzo anual |
| Agentes | Subagentes de Claude Code orquestados por el agente principal | Misma calidad de modelo, cero configuración extra, revisión centralizada |

## 2. Estructura de carpetas

```
ProyectoFinal_Topicos2/
├─ .github/workflows/ci.yml          # lint + typecheck + tests + SonarCloud
├─ docs/
│  ├─ BITACORA.md                    # qué hizo cada agente, cambios y decisiones
│  ├─ ARQUITECTURA.md                # diagrama y explicación técnica
│  ├─ MANUAL_USUARIO.md
│  └─ img/                           # diagramas y capturas
├─ supabase/
│  └─ migrations/0001_esquema_inicial.sql
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx / page.tsx       # landing pública
│  │  ├─ sign-in/[[...sign-in]]/     # Clerk
│  │  ├─ sign-up/[[...sign-up]]/
│  │  └─ (app)/                      # zona protegida
│  │     ├─ layout.tsx               # navegación + alertas
│  │     ├─ dashboard/
│  │     ├─ mascotas/                # lista, nueva, [id], [id]/editar
│  │     │  └─ [id]/
│  │     │     ├─ vacunas/           # CRUD de vacunas de esa mascota
│  │     │     └─ esquema/           # vacunas faltantes / opcionales
│  │     ├─ calendario/
│  │     └─ reportes/
│  ├─ components/                    # ui/, mascotas/, vacunas/, reportes/, layout/
│  ├─ lib/
│  │  ├─ dominio/                    # LÓGICA PURA + pruebas Vitest
│  │  │  ├─ fechas.ts                # próxima fecha, edad en semanas
│  │  │  ├─ estados.ts               # al día / próxima / vencida
│  │  │  ├─ esquema.ts               # aplicadas / faltantes / opcionales
│  │  │  └─ reportes.ts              # cumplimiento, gastos, agrupaciones
│  │  ├─ validacion/                 # esquemas zod
│  │  ├─ supabase/servidor.ts        # cliente con service_role (server-only)
│  │  └─ auth.ts                     # requireUserId()
│  ├─ servicios/                     # acceso a datos (siempre filtra por userId)
│  ├─ acciones/                      # Server Actions (validan + llaman servicios)
│  ├─ types/
│  └─ middleware.ts                  # Clerk protege (app)/*  (proxy.ts en Next 16)
├─ .env.example
├─ vitest.config.ts
├─ sonar-project.properties
└─ README.md
```

## 3. Equipo de agentes

| Agente | Responsabilidad | Carpetas que toca |
|---|---|---|
| **Orquestador** (sesión principal) | Plan, contratos (tipos, esquema), integración, revisión, bitácora | todo / `docs/` |
| **A1 · Backend** | Cliente Supabase, servicios, Server Actions, validación zod, fotos | `lib/supabase`, `servicios`, `acciones`, `lib/validacion` |
| **A2 · Dominio + pruebas** | Funciones puras con TDD en Vitest | `lib/dominio` |
| **A3 · Interfaz** | Layout, mascotas, vacunas, esquema, calendario, alertas | `app/(app)`, `components` |
| **A4 · Reportes** | Consultas de reportes, filtros, Recharts, dashboard, PDF | `app/(app)/reportes`, `dashboard`, `components/reportes` |
| **A5 · Calidad y docs** | CI, SonarCloud, Vercel, README, manual | `.github`, `docs`, configs |

Cada agente trabaja en su propia carpeta (worktree aislado), entrega su parte con un resumen y el
orquestador revisa, corre pruebas, integra en `main` y actualiza `docs/BITACORA.md`.

## 4. Fases

| Fase | Contenido | Quién | Entregable |
|---|---|---|---|
| **0 · Base** | Crear repo, `create-next-app`, Clerk, Supabase, tipos y contratos, ejecutar SQL | Orquestador | App vacía con login funcionando |
| **1 · Núcleo** | Lógica de dominio + backend + CI | A2, A1, A5 en paralelo | Tests verdes, servicios listos |
| **2 · Pantallas** | CRUDs, esquema, calendario/alertas · reportes, dashboard, PDF | A3 y A4 en paralelo | App completa |
| **3 · Calidad** | Integración, pruebas manuales, SonarCloud, despliegue Vercel | Orquestador + A5 | URL pública |
| **4 · Cierre** | README, manual, resumen de uso de IA para el informe | A5 + Orquestador | Documentación final |

Al cerrar cada fase: resumen de lo hecho + decisiones → `docs/BITACORA.md`, y se espera aprobación.

## 5. Librerías a agregar

| Librería | Por qué |
|---|---|
| `@clerk/nextjs` | Autenticación (stack) |
| `@supabase/supabase-js` | Cliente de base de datos (stack) |
| `recharts` | Gráficos de reportes (stack) |
| `zod` | Validación de datos en el servidor, tipada |
| `@react-pdf/renderer` | PDF del carnet/informe con diseño controlado (alternativa ligera: `jspdf`) |
| `vitest` (+ `@vitest/coverage-v8`) | Pruebas y cobertura para SonarCloud |

Fechas: funciones propias (sin `date-fns`), ya que solo se suman meses/semanas y se comparan días.
