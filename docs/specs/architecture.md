# Arquitectura

> Detalle completo (capas, componentes, secuencias, decisiones de diseño, seguridad): [ARQUITECTURA.md](../ARQUITECTURA.md).

## Original (Etapa 2, enviada al profesor)

![Arquitectura original de la Etapa 2: interfaz React + Tailwind, lógica del servidor con Server Actions, Clerk, Supabase PostgreSQL y el ciclo de desarrollo con Claude, Copilot, GitHub, Vitest, SonarQube y Vercel](../img/arquitectura-original.png)

## Final (diciembre 2026)

![Arquitectura final: interfaz con Inicio, Cuidado y mascota compañera nuevos; servidor con proxy de Clerk, Server Actions con zod, servicios aislados por usuario, lógica pura, PDF y /api/salud; Supabase con PostgreSQL y Storage; ciclo de desarrollo con el estudiante, el orquestador Claude Code, 10 subagentes, GitHub, GitHub Actions, SonarCloud y Vercel](../img/arquitectura-final.png)

Fuente editable del diagrama final: [`img/arquitectura-final.html`](../img/arquitectura-final.html).

## Qué cambió y por qué

| Cambio | Motivo |
|---|---|
| **Inicio** como primera pantalla; el *dashboard* pasó a **Reportes → Panel de gráficas** | Pedido del estudiante (Fase 6): al entrar, ver primero lo que toca hoy. |
| Nuevos módulos **Cuidado** (26 guías de aseo) y **mascota compañera** (estado en `localStorage`) | Ideas del estudiante en la Fase 6; la compañera no necesita base de datos. |
| **Supabase Storage** con bucket privado y URLs firmadas | Fotos opcionales de las mascotas sin dejarlas públicas. |
| **`GET /api/salud`** + tarea diaria de GitHub Actions | El plan gratis de Supabase se pausa por inactividad; la tarea lo mantiene activo. |
| **SonarCloud** en lugar de SonarQube | Gratis para repositorios públicos y se integra al CI sin servidor propio. |
| **Orquestador + 10 subagentes de Claude Code** en lugar de Claude + Copilot | Trabajo en paralelo con contratos fijos y revisión centralizada (ver [ai-log.md](ai-log.md)). |
| Lógica de negocio en **funciones puras** (`src/lib`) con TDD | Se prueba sin base de datos; alimenta la cobertura de SonarCloud (98,2 %). |

## Principios que no cambiaron
- El navegador **nunca** habla con Supabase: solo el servidor, con `service_role`.
- Toda consulta empieza con `requireUserId()` y filtra por `user_id`.
- Toda entrada del usuario se valida con zod en el servidor.
