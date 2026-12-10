# Resumen del uso de IA generativa · VacuPet

**Proyecto:** VacuPet — app web de control de vacunas para mascotas
**Curso:** Tópicos Especiales II · Universidad Tecnológica de Panamá
**Autor:** Christian Dutary
**Herramienta principal:** Claude Code (modelo Claude Opus 5.5) con subagentes
**Periodo de construcción:** 8 y 9 de diciembre de 2026

> Objetivo del curso: demostrar cómo la IA generativa acelera **todo** el ciclo de desarrollo —requisitos, diseño,
> código, pruebas, calidad, despliegue y documentación— **sin sacrificar calidad**. Este documento resume cómo se hizo,
> con qué resultados y qué límites tuvo. El detalle cronológico está en [BITACORA.md](BITACORA.md).

---

## 1. Modelo de trabajo: un orquestador y un equipo de agentes

```mermaid
flowchart TB
    E["👤 Estudiante<br/>decisiones, cuentas, llaves, revisión"]
    O["🧭 Orquestador (Claude Code)<br/>plan, contratos, integración, revisión, commits"]
    A1["A1 · Backend<br/>servicios, Server Actions, validación"]
    A2["A2 · Dominio + pruebas<br/>fechas, estados, esquema, reportes (TDD)"]
    A3["A3 · Interfaz<br/>pantallas, calendario, alertas"]
    A4["A4 · Reportes<br/>informes, dashboard, PDF"]
    A5["A5 · Calidad y docs<br/>CI, SonarCloud, README, manual"]
    E <--> O
    O --> A1 & A2 & A5
    O --> A3 & A4
```

| Rol | Quién | Responsabilidad |
|---|---|---|
| **Estudiante** | Humano | Requisitos y prompt inicial, decisiones de alcance (repo público, foto opcional, acceso por `userId`), creación de cuentas (Clerk, Supabase, Vercel, SonarCloud), manejo de llaves secretas, aprobación final |
| **Orquestador** | Claude Code (sesión principal) | Plan por fases, *contratos* (tipos y firmas), reglas del equipo (`CLAUDE.md`), lanzamiento de agentes, revisión de seguridad, integración, pruebas end-to-end, commits y bitácora |
| **A1–A5** | Subagentes de Claude Code | Cada uno con carpetas propias, sin permiso para instalar librerías ni hacer commits; entregan un reporte en `docs/bitacora/` |

### Técnicas que hicieron funcionar al equipo
1. **Contract-first:** antes de paralelizar, el orquestador escribió los tipos (`src/types/`) y las firmas con JSDoc de la lógica
   (`src/lib/dominio/*.ts` con `throw "No implementado"`). Así el backend (A1) y la lógica (A2) trabajaron **a la vez** sin bloquearse.
2. **Reglas compartidas en `CLAUDE.md`:** stack fijo, seguridad obligatoria (`requireUserId()` + filtro por `user_id`), avisos de
   versión (Next 16, Clerk Core 3, Cache Components), carpetas por agente y "nada de commits".
3. **Carpetas disjuntas en el mismo árbol** (sin worktrees) para evitar reinstalar `node_modules` por agente en OneDrive.
4. **Dependencias instaladas una sola vez** por el orquestador: ningún agente tocó `package.json`.
5. **Kit de UI compartido** creado antes de la fase de pantallas, para que A3 y A4 produjeran una interfaz consistente.
6. **Revisión antes de integrar:** cada entrega pasó por typecheck, lint, pruebas, build y auditoría de seguridad del orquestador.

---

## 2. La IA en cada etapa del ciclo

| Etapa | Qué hizo la IA | Evidencia |
|---|---|---|
| **Requisitos** | Analizó el documento de la Etapa 2, el diagrama y el prompt; detectó 4 inconsistencias (foto, Excel, tabla `usuarios`, GitHub Actions) y las planteó al estudiante. A5 redactó **23 historias de usuario** con criterios Dado/Cuando/Entonces. | [historias-de-usuario.md](historias-de-usuario.md) |
| **Diseño** | Estructura de carpetas, plan de fases, modelo de datos mejorado (serie inicial de cachorros, `CHECK`, índices, `ON DELETE CASCADE`, RLS sin políticas), arquitectura en capas con diagramas Mermaid. | [PLAN.md](PLAN.md), [ARQUITECTURA.md](ARQUITECTURA.md), `supabase/migrations/` |
| **Código** | 105 archivos TypeScript (~7 100 líneas): dominio, validación, servicios, Server Actions, 17 rutas, dashboard, 7 informes y PDF. | `src/` |
| **Pruebas** | **228 pruebas** Vitest (≈2 000 líneas), TDD en la lógica de dominio; **17 pruebas end-to-end** con datos reales manejando un navegador. | [BITACORA.md § Fase 3a](BITACORA.md) |
| **Calidad** | CI en GitHub Actions; SonarCloud: 5 hallazgos detectados y corregidos → **Quality Gate OK, 0 issues, A/A/A**. | [BITACORA.md § Fase 3c](BITACORA.md) |
| **Despliegue** | Guía paso a paso para Vercel; validación de producción (login, CRUD con foto, PDF). | https://vacupet.vercel.app |
| **Documentación** | README, guía de configuración, arquitectura, historias, manual de usuario con capturas, bitácora por fase y por agente, este resumen. | `docs/` |

---

## 3. Métricas

| Métrica | Valor |
|---|---|
| Agentes de IA utilizados | 1 orquestador + 5 subagentes (6 lanzamientos; A5 participó dos veces) |
| Tiempo de los subagentes | A1 ≈ 6 min · A2 ≈ 5 min · A5 ≈ 5 min · A3 ≈ 14 min · A4 ≈ 14 min · A5 manual ≈ 3 min (en paralelo por fase) |
| Commits | 13 al cierre del proyecto (incluido este ajuste), todos revisados por el orquestador |
| Código fuente | 105 archivos `.ts/.tsx`, ~7 100 líneas (sin pruebas) |
| Pruebas unitarias | 228 en 20 archivos · cobertura de la lógica de negocio (`src/lib`) **99,7 %** |
| Pruebas end-to-end | 17 escenarios (incluido aislamiento entre usuarios) |
| SonarCloud | Quality Gate **OK** · 0 bugs · 0 vulnerabilidades · 0 *code smells* · 0 *hotspots* · duplicación 0 % |
| Cobertura en SonarCloud | 58,1 % (mide también pantallas y servicios; ver § 6) |
| Indicadores de éxito del proyecto | Registrar vacuna < 1 min (formulario de 2 campos obligatorios) · 100 % de fechas calculadas por el servidor · alertas 15 días antes · PDF en 1 clic |

---

## 4. Errores de la IA y cómo se detectaron

La IA **no fue infalible**. Lo importante es que los errores se detectaron con verificación sistemática:

| Problema | Cómo se detectó | Solución |
|---|---|---|
| Conocimiento desactualizado: Next 16 renombró `middleware` → `proxy`; Clerk Core 3 eliminó `<SignedIn>` | Leyendo la documentación incluida en `node_modules` antes de escribir código | Uso de `proxy.ts` y `<Show>`; avisos en `CLAUDE.md` para los agentes |
| *Cache Components* activado por defecto exige `<Suspense>` en datos dinámicos | Revisando `next.config.ts` antes de la fase de pantallas | Regla en `CLAUDE.md`; A3/A4 lo aplicaron |
| El CI falló: faltaban los tipos de rutas generados por Next | Primera ejecución de GitHub Actions | `typecheck = next typegen && tsc` |
| `sign-in`/`sign-up` rompían el build de producción | Los agentes A3 y A4 lo reportaron al compilar | Envueltos en `<Suspense>` |
| URL de Supabase copiada con `/rest/v1/` | Script de validación del orquestador | Corrección automática |
| 5 hallazgos de SonarCloud (acciones sin SHA, `npm ci` con scripts, regex con *backtracking*, `autoFocus`) | Análisis de SonarCloud leído vía API | Corregidos en un commit; nuevo análisis: 0 issues |
| Columna "Total" oculta en las tablas de gastos | Revisando las capturas del manual | Variante compacta de tabla |

---

## 5. Lo que hizo el humano (y por qué importa)

- **Definió el problema y el alcance** (documento de la Etapa 2 y prompt inicial).
- **Tomó las decisiones de negocio y seguridad** que la IA planteó como preguntas: repo público, acceso por `userId`, foto opcional, seguir con Supabase en vez de MongoDB.
- **Creó las cuentas y manejó las llaves secretas** sin pegarlas en el chat (la IA las leyó del `.env.local` y las subió a GitHub por tubería, sin mostrarlas).
- **Delegó aprobaciones de forma explícita** ("hazlo tú y apruébalo como si fuera yo") y supervisó cada fase.

La IA aceleró el trabajo, pero la **responsabilidad** sobre requisitos, datos sensibles y decisiones quedó en el estudiante.

---

## 6. Límites y riesgos conocidos

| Tema | Estado |
|---|---|
| Cobertura en SonarCloud (58 %) vs Vitest (99,7 %) | Las pruebas unitarias cubren la lógica de negocio, que es lo que exige el proyecto; pantallas y servicios se validaron con pruebas end-to-end manuales, no automatizadas. |
| Escrituras no atómicas | Registrar una vacuna y recalcular su serie son pasos separados (Supabase JS no tiene transacciones). Mejora: función SQL (RPC). |
| Clerk en modo desarrollo | Clerk no admite `*.vercel.app` como dominio de producción; la app muestra "Development mode". Aceptable para un proyecto académico. |
| `createRouteMatcher` deprecado | La app ya valida la sesión en cada servicio; migrar cuando Clerk publique su siguiente versión mayor. |
| Catálogo de vacunas | Información referencial basada en esquemas generales; no reemplaza al veterinario. |

---

## 7. Lecciones aprendidas

1. **Contratos primero, agentes después.** Definir tipos y firmas antes de paralelizar evitó conflictos y retrabajo.
2. **Verificar contra la documentación instalada**, no contra la memoria del modelo: las librerías cambian más rápido que el entrenamiento.
3. **Automatizar la verificación** (typecheck, lint, pruebas, build, CI, SonarCloud) es lo que permite confiar en código generado.
4. **Probar como usuario real** encontró lo que las pruebas unitarias no ven (configuración, permisos, un bug visual).
5. **Documentar mientras se trabaja** (bitácora por fase y por agente) deja trazabilidad para el informe sin esfuerzo extra al final.
