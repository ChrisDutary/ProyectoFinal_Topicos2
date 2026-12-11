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
    A6["A6 · Ilustración<br/>logo, íconos y avatares SVG"]
    E <--> O
    O --> A1 & A2 & A5
    O --> A3 & A4 & A6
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
| Agentes de IA utilizados | 1 orquestador + 10 subagentes (15 lanzamientos en 6 fases; A3, A4 y A5 volvieron en la Fase 5; A7–A10 en la Fase 6) |
| Tiempo de los subagentes | A1 ≈ 6 min · A2 ≈ 5 min · A5 ≈ 5 min · A3 ≈ 14 min · A4 ≈ 14 min · A5 manual ≈ 3 min · Fase 5: A6 ≈ 9 min, A3 ≈ 7 min, A4 ≈ 12 min · Fase 6: A7 ≈ 5 min, A9 ≈ 4 min, A8 ≈ 6 min, A10 ≈ 10 min (en paralelo por fase) |
| Commits | 24 al cierre de la Fase 7, todos revisados por el orquestador; las Fases 6 y 7 se integraron por **rama aparte** con merge aprobado por el estudiante |
| Código fuente | 122 archivos `.ts/.tsx`, ~12 400 líneas (sin pruebas) |
| Pruebas unitarias | 415 en 34 archivos · cobertura de la lógica de negocio (`src/lib`) **98,2 %** |
| Pruebas end-to-end | 17 escenarios (incluido aislamiento entre usuarios) |
| SonarCloud | Quality Gate **OK** · 0 bugs · 0 vulnerabilidades · 0 *code smells* · 0 *hotspots* · duplicación 0 % |
| Cobertura en SonarCloud | 98,9 % sobre la lógica de negocio (interfaz y servicios excluidos solo de la métrica; ver § 6) |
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
| La app se desbordaba en el celular (página de 562 px en pantalla de 390 px) | **El estudiante** lo vio en su teléfono; el orquestador lo reprodujo midiendo anchos con el navegador | Rediseño de reportes sin pestañas ni tablas; verificación de cada página a 390 px |
| Quality Gate en ERROR tras la Fase 5 (cobertura de código nuevo 75,7 %) | Consulta de las condiciones del gate vía API | Primero se envió la cobertura de todo `src/` (empeoró a 61,4 % al contar la interfaz); luego se definió que la cobertura se mide sobre `src/lib`, documentado en `sonar-project.properties` → gate OK |
| Una mascota de prueba quedó sin borrar y salió en capturas | Revisión de la base de datos antes de documentar | Borrado y capturas repetidas |

---

## 4b. Fase 5: iteración con retroalimentación del usuario

Tras usar la app en su celular, el estudiante pidió: quitar emojis, avatares ilustrados seleccionables, reportes más fáciles y
una alerta inmediata de foto inválida, y reportó un descuadre en móvil. El orquestador **preguntó antes de diseñar** (estilo de
reportes, estilo gráfico y logo, con vistas previas), fijó contratos (migración `0002`, catálogo de avatares, firmas de íconos) y lanzó
tres agentes en paralelo. El agente de reportes usó los *skills* `dataviz` y `design:ux-copy`; el de ilustración revisó sus propios
dibujos en capturas y redibujó 5 razas. Esto muestra el ciclo completo: **uso real → retroalimentación → plan → agentes → verificación**.

## 4c. Fase 6: nuevas funciones en rama aparte

El estudiante propuso una página de inicio tras iniciar sesión y mover el panel de gráficas a Reportes; pidió la **opinión de la IA
antes de ejecutar**, que recomendó qué mostrar en Inicio (frase de estado, "Lo que toca", mascotas, accesos rápidos y bienvenida).
Sobre esa base añadió tres ideas propias: una **mascota compañera** estilo tamagotchi, un **formulario con más datos opcionales** y
una sección de **Cuidado** inspirada en una captura de otra app. Esta vez exigió trabajar en una **rama aparte** y aprobar el merge
solo después de las pruebas. El orquestador fijó contratos (migración `0003`, tipos, íconos, navegación de 5 pestañas, montaje de la
compañera) y lanzó **cuatro agentes en paralelo** (A7 Inicio, A8 Compañera, A9 Formulario, A10 Cuidado). Luego integró, compiló,
probó en el navegador a 390 px y **detuvo el merge** al comprobar que la migración aún no estaba aplicada (habría roto el alta de
mascotas en producción); lo hizo tras la confirmación del estudiante y una prueba de guardado real. Un ajuste posterior de colores
(Cuidado con el verde de la app y un color por tema) siguió el mismo flujo rama → pruebas → aprobación → merge. En la Fase 7 (portada
más amigable y compañera que se puede arrastrar) la IA volvió a **proponer opciones** y el estudiante eligió; también **descartó
por ahora** un selector de cuatro idiomas cuando la IA le mostró el tamaño real del trabajo.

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
| Alcance de la cobertura | La métrica de SonarCloud se calcula sobre la lógica de negocio (`src/lib`, 98,9 %). Pantallas, componentes y servicios se validaron con pruebas end-to-end manuales, no automatizadas; con todo `src/` la cobertura sería ~46 %. |
| Avatares | Dibujos lineales originales; algunas razas (bulldog francés, pastor alemán) podrían refinarse. |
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
