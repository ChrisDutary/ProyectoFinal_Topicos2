# VacuPet · Control de vacunas para mascotas

[![CI](https://github.com/ChrisDutary/ProyectoFinal_Topicos2/actions/workflows/ci.yml/badge.svg)](https://github.com/ChrisDutary/ProyectoFinal_Topicos2/actions/workflows/ci.yml)
[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=ChrisDutary_ProyectoFinal_Topicos2&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=ChrisDutary_ProyectoFinal_Topicos2)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=ChrisDutary_ProyectoFinal_Topicos2&metric=coverage)](https://sonarcloud.io/summary/new_code?id=ChrisDutary_ProyectoFinal_Topicos2)

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-estricto-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?logo=clerk&logoColor=white)
![Supabase](https://img.shields.io/badge/DB-Supabase-3FCF8E?logo=supabase&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel)

Aplicación web responsive para que los dueños de perros y gatos **nunca se pierdan una vacuna** y
tengan todo el historial de vacunación organizado, disponible y fácil de consultar.

Proyecto final del curso **Tópicos Especiales II** (Universidad Tecnológica de Panamá). Su objetivo
académico es demostrar el uso de **IA generativa en todo el ciclo de desarrollo**: requisitos, diseño,
código, pruebas, calidad, despliegue y documentación.

> **Información referencial. Consulte a su médico veterinario.**
> El catálogo de vacunas y sus intervalos se basan en esquemas generales (p. ej. guías WSAVA);
> la app no reemplaza el criterio de un profesional.

---

## Problema que resuelve

Hoy la información de vacunación de una mascota suele estar en un carnet de papel que se pierde, en la
memoria del dueño o repartida entre varias mascotas con calendarios distintos. Esto provoca vacunas
atrasadas (riesgo de rabia, parvovirus, moquillo…), gastos evitables y problemas al viajar o al pedir
un certificado.

**Outcome:** que el dueño nunca se pierda una vacuna y tenga todo el historial en un solo lugar.
Detalle completo en [`docs/PROBLEMA_Y_OUTCOME.md`](docs/PROBLEMA_Y_OUTCOME.md).

### Indicadores de éxito

- Registrar una vacuna en **menos de 1 minuto**.
- **100 %** de las próximas fechas calculadas sin intervención del usuario.
- Alertas de vacunas próximas con **15 días** de anticipación.
- Generar un informe PDF en **menos de 3 clics**.

## Funcionalidades por módulo

| Módulo | Qué permite |
|---|---|
| **Autenticación** | Registro e inicio de sesión con Clerk; todas las páginas internas están protegidas. |
| **Mascotas** | Crear, ver, editar y eliminar mascotas (nombre, especie, fecha de nacimiento y, opcionales, raza, sexo, color, peso, esterilización, microchip, alergias, notas, foto o avatar ilustrado). |
| **Vacunas** | Registrar, editar y eliminar vacunas aplicadas (tipo del catálogo, fecha, veterinario/clínica, lote, costo, observaciones). |
| **Próxima fecha y estado** | La próxima fecha se calcula sola en el servidor (serie inicial y refuerzo). Estados: al día, próxima (≤ 15 días) y vencida. |
| **Esquema recomendado** | Compara lo aplicado con el catálogo por especie y edad: aplicadas, faltantes, opcionales y pendientes por edad, con % de cumplimiento. |
| **Calendario y alertas** | Calendario de próximas dosis y alertas en pantalla de vacunas próximas y vencidas. |
| **Reportes** | Historial por mascota, próximas en 30/60/90 días, vencidas con días de atraso, % de cumplimiento, gasto por mascota/mes/año y vacunas por veterinaria; filtros por mascota, vacuna y fechas; gráficos con Recharts. |
| **Inicio** | Primera pantalla tras iniciar sesión: estado en una frase, "Lo que toca" (vencidas y próximas 7 días con "Registrar dosis"), mis mascotas y accesos rápidos. |
| **Panel de gráficas** | Dentro de Reportes: total de mascotas, vacunas aplicadas, próximas, vencidas, gasto y gráficos. |
| **Mascota compañera** | Botón flotante con la foto/avatar de la mascota principal: saluda ("¡Woof!"/"¡Miau!"), avisa de sus vacunas y tiene necesidades estilo tamagotchi (comida, paseo, baño, cariño). Se puede **arrastrar** a cualquier parte de la pantalla y avisa que se puede tocar al aparecer. |
| **Cuidado** | Guías de aseo y bienestar por especie (Aseo, Salud, Rutina) en ventanas con pasos, favoritos y lista de verificación semanal. |
| **Exportación PDF** | Carnet / informe de vacunación descargable en PDF. |

## Stack

| Capa | Tecnología |
|---|---|
| Frontend y backend | Next.js 16 (App Router, Server Actions) + React 19 + TypeScript estricto |
| Estilos | Tailwind CSS 4 |
| Autenticación | Clerk |
| Base de datos y archivos | Supabase (PostgreSQL + Storage) |
| Validación | zod 4 |
| Gráficos | Recharts 3 |
| PDF | @react-pdf/renderer |
| Pruebas | Vitest 5 + cobertura v8 |
| CI y calidad | GitHub Actions + SonarCloud |
| Despliegue | Vercel |

## Arquitectura

| Original (Etapa 2) | Final (diciembre 2026) |
|---|---|
| ![Arquitectura original de la Etapa 2](docs/img/arquitectura-original.png) | ![Arquitectura final con Inicio, Cuidado, mascota compañera, Storage, /api/salud, SonarCloud y el equipo de agentes](docs/img/arquitectura-final.png) |

Qué cambió entre ambas y por qué: [`docs/specs/architecture.md`](docs/specs/architecture.md).
Explicación detallada, diagramas Mermaid (componentes, entidad-relación y secuencias) y decisiones de
diseño en [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

## Demo

🌐 **App en producción:** https://vacupet.vercel.app

Crea una cuenta gratis para probarla (Clerk en modo desarrollo: verás la etiqueta *Development mode* en el login).

### Capturas

| Inicio | Mis mascotas |
|---|---|
| ![Inicio](docs/img/manual-inicio-app.png) | ![Mascotas](docs/img/captura-mascotas.png) |
| **Mascota compañera (celular)** | **Cuidado (celular)** |
| ![Mascota compañera](docs/img/manual-companera.png) | ![Cuidado](docs/img/manual-cuidado.png) |
| **Panel de gráficas** | **Reportes** |
| ![Panel de gráficas](docs/img/captura-dashboard.png) | ![Reportes](docs/img/manual-reportes.png) |
| **Esquema recomendado** | **Calendario y alertas** |
| ![Esquema](docs/img/captura-esquema.png) | ![Calendario](docs/img/captura-calendario.png) |

_Capturas tomadas durante las pruebas end-to-end con datos de prueba._

## Requisitos

- [Node.js](https://nodejs.org/) **22** o superior y npm.
- [Git](https://git-scm.com/).
- Cuentas gratuitas en [Clerk](https://clerk.com), [Supabase](https://supabase.com) y, para desplegar,
  [Vercel](https://vercel.com) y [SonarCloud](https://sonarcloud.io) (con tu cuenta de GitHub).

## Puesta en marcha (paso a paso)

> Guía detallada de qué pulsar en cada servicio: [`docs/GUIA_CONFIGURACION.md`](docs/GUIA_CONFIGURACION.md).

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/ChrisDutary/ProyectoFinal_Topicos2.git
   cd ProyectoFinal_Topicos2
   ```
2. **Instalar dependencias**
   ```bash
   npm install
   ```
3. **Crear las cuentas**: una aplicación en Clerk y un proyecto en Supabase (región East US).
4. **Crear la base de datos**: en Supabase → *SQL Editor*, pega y ejecuta el contenido de
   [`supabase/migrations/0001_esquema_inicial.sql`](supabase/migrations/0001_esquema_inicial.sql).
   Crea las tablas, activa RLS, crea el bucket `fotos-mascotas` y carga el catálogo de vacunas.
5. **Variables de entorno**: copia `.env.example` como `.env.local` y complétalo:
   ```bash
   cp .env.example .env.local
   ```
   | Variable | Dónde se obtiene | ¿Secreta? |
   |---|---|---|
   | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk → API Keys | No (pública) |
   | `CLERK_SECRET_KEY` | Clerk → API Keys | **Sí** |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | No |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API Keys (service_role / secret) | **Sí** |

   Las variables `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, etc. ya vienen con su valor en `.env.example`.
   `.env.local` está en `.gitignore`: **nunca** lo subas al repositorio.
6. **Ejecutar en desarrollo**
   ```bash
   npm run dev
   ```
   Abre <http://localhost:3000>.

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo en `localhost:3000`. |
| `npm run build` | Compilación de producción (requiere llaves reales de Clerk). |
| `npm run start` | Sirve la compilación de producción. |
| `npm run lint` | ESLint. |
| `npm run typecheck` | Verificación de tipos con TypeScript (`tsc --noEmit`). |
| `npm test` | Pruebas unitarias con Vitest. |
| `npm run test:watch` | Pruebas en modo observación. |
| `npm run coverage` | Pruebas con cobertura (`coverage/lcov.info`, usado por SonarCloud). |
| `npm run verificar:bd` | Verifica la conexión con Supabase, las tablas, el catálogo y el bucket de fotos. |
| `npm run ver:vacunas` | Diagnóstico: lista las vacunas aplicadas con su próxima fecha calculada. |

## Estructura de carpetas

```
ProyectoFinal_Topicos2/
├─ .github/workflows/ci.yml     # CI: lint + typecheck + cobertura + SonarCloud
├─ CHANGELOG.md                 # historial de cambios por fase
├─ docs/                        # plan, bitácora, arquitectura, guías e historias de usuario
│  ├─ specs/                     # outcome, arquitectura, reglas, API, modelo de datos, criterios, AI log
│  ├─ bitacora/                 # reporte de cada agente de IA
│  └─ img/                      # diagramas y capturas
├─ supabase/migrations/         # script SQL del esquema y datos semilla
├─ src/
│  ├─ app/                      # rutas (App Router)
│  │  ├─ sign-in/, sign-up/     # páginas de Clerk
│  │  └─ (app)/                 # zona protegida: inicio, mascotas, calendario, cuidado, reportes
│  ├─ components/               # componentes de UI por módulo
│  ├─ acciones/                 # Server Actions (validan con zod y llaman servicios)
│  ├─ servicios/                # acceso a datos (siempre filtra por userId)
│  ├─ lib/
│  │  ├─ dominio/               # lógica de negocio pura + pruebas Vitest
│  │  ├─ validacion/            # esquemas zod
│  │  ├─ supabase/servidor.ts   # cliente Supabase solo de servidor
│  │  └─ auth.ts                # requireUserId()
│  ├─ types/                    # tipos de BD y de dominio
│  └─ proxy.ts                  # protección de rutas con Clerk (middleware en Next 16)
├─ .env.example
├─ sonar-project.properties
└─ vitest.config.ts
```

## Cómo se trabajó con agentes de IA

El proyecto se construyó con **Claude Code** organizado como un equipo de agentes:

| Agente | Responsabilidad |
|---|---|
| **Orquestador** | Plan, contratos (tipos, firmas, esquema SQL), integración, revisión y bitácora. |
| **A1 · Backend** | Cliente Supabase, servicios, Server Actions, validación zod, fotos. |
| **A2 · Dominio + pruebas** | Funciones puras (fechas, estados, esquema, reportes) con TDD en Vitest. |
| **A3 · Interfaz** | Layout, mascotas, vacunas, esquema, calendario y alertas. |
| **A4 · Reportes** | Reportes, filtros, gráficos, dashboard y PDF. |
| **A5 · Calidad y docs** | CI, SonarCloud, README, guías y documentación técnica. |
| **A6 · Ilustración** | Logo, íconos lineales y avatares a color por raza. |
| **A7 · Inicio** | Página de Inicio y traslado del panel de gráficas a Reportes. |
| **A8 · Compañera** | Mascota compañera flotante (tamagotchi). |
| **A9 · Formulario** | Datos extra opcionales de la mascota y mascota principal. |
| **A10 · Cuidado** | Sección de guías de aseo con ilustraciones, modales y lista semanal. |

El orquestador define los contratos, cada agente trabaja solo en sus carpetas y entrega un reporte; el
orquestador revisa, ejecuta pruebas e integra. El estudiante aprueba cada fase. Todo lo generado por la
IA se revisa, se prueba y se corrige antes de integrarse.

- Plan y fases: [`docs/PLAN.md`](docs/PLAN.md)
- Registro de lo que hizo cada agente y sus decisiones: [`docs/BITACORA.md`](docs/BITACORA.md)
- Historias de usuario: [`docs/historias-de-usuario.md`](docs/historias-de-usuario.md)
- **Resumen del uso de IA** (métricas, errores detectados, límites y lecciones): [`docs/RESUMEN_USO_IA.md`](docs/RESUMEN_USO_IA.md)
- **AI Development Log** (herramientas, equipo, línea de tiempo y prompts): [`docs/specs/ai-log.md`](docs/specs/ai-log.md)

### Cómo identificar el trabajo humano y el de los agentes

| Dónde | Cómo se distingue |
|---|---|
| **Commits** | Todos los escribió el **orquestador** (Claude Code) en la cuenta del estudiante y llevan la línea `Co-Authored-By: Claude …`. El mensaje empieza con la fase (`Fase 6: …`, `Docs: …`, `Calidad: …`) y en la bitácora se ve qué agente hizo cada parte. Los commits `Merge pull request …` se crean cuando el **estudiante** aprueba y fusiona el PR en GitHub. |
| **Issues** | Etiqueta `agente-ia` = trabajo de los agentes; `decision-humana` = decisión o aprobación del estudiante. Cada issue nombra al agente responsable y lo que decidió el estudiante. |
| **PRs** | Describen qué hicieron los agentes y la sección *Revisión y aprobación humana*. |
| **Bitácora** | [`docs/BITACORA.md`](docs/BITACORA.md) registra por fase qué pidió el estudiante, qué hizo cada agente y quién aprobó; los reportes de cada agente están en [`docs/bitacora/`](docs/bitacora/). |

Los issues #1–#13 y los PRs #16–#18 son **retroactivos**: se crearon el 16/12/2026 para registrar trabajo ya hecho
(GitHub no permite fechas pasadas) y llevan la fecha real en el texto. Los commits conservan su fecha original.
Historial de cambios por fase: [`CHANGELOG.md`](CHANGELOG.md).

## Specs

| Spec | Archivo |
|---|---|
| Outcome | [`docs/specs/outcome.md`](docs/specs/outcome.md) |
| Arquitectura (original y final) | [`docs/specs/architecture.md`](docs/specs/architecture.md) |
| Reglas de negocio | [`docs/specs/business-rules.md`](docs/specs/business-rules.md) |
| API | [`docs/specs/api.md`](docs/specs/api.md) |
| Modelo de datos | [`docs/specs/data-model.md`](docs/specs/data-model.md) |
| Criterios de aceptación | [`docs/specs/acceptance-criteria.md`](docs/specs/acceptance-criteria.md) |
| AI log | [`docs/specs/ai-log.md`](docs/specs/ai-log.md) |

## Manual de usuario

Guía paso a paso con capturas para el dueño de la mascota: [`docs/MANUAL_USUARIO.md`](docs/MANUAL_USUARIO.md).

## Calidad

| Indicador | Resultado |
|---|---|
| Pruebas unitarias (Vitest) | 228 · cobertura de la lógica de negocio 99,7 % |
| Pruebas end-to-end con datos reales | 17 escenarios ✅ (ver bitácora, Fase 3a) |
| SonarCloud | Quality Gate OK · 0 bugs · 0 vulnerabilidades · 0 code smells · A/A/A |
| CI (GitHub Actions) | Lint, tipos, pruebas y SonarCloud en cada push |

## Seguridad

- **Acceso a datos solo desde el servidor.** El navegador nunca habla con Supabase; las consultas se
  hacen desde Server Actions y servicios con un cliente marcado `server-only`.
- **Filtrado por usuario.** Cada servicio obtiene el `userId` de Clerk con `requireUserId()` y **toda**
  consulta (leer, actualizar, borrar) filtra por `user_id = userId`.
- **RLS activo sin políticas.** Las tablas tienen Row Level Security activado y ninguna política: la
  llave pública (anon) no puede leer ni escribir nada; solo la llave de servidor accede.
- **Validación en el servidor** de toda entrada con zod.
- **Fotos privadas** en un bucket de Storage privado, mostradas con URLs firmadas temporales.
- **Secretos fuera del repo:** `.env.local` está ignorado; en Vercel y GitHub se configuran como
  variables/secretos.

## Aviso

**Información referencial. Consulte a su médico veterinario.**

## Autor

**Christian Dutary** – Universidad Tecnológica de Panamá (UTP)
Licenciatura en Desarrollo de Software · Tópicos Especiales II
