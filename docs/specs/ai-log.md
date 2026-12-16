# AI Development Log

Registro de cómo se usó la IA en el desarrollo. Las versiones completas son:

| Documento | Contenido |
|---|---|
| [RESUMEN_USO_IA.md](../RESUMEN_USO_IA.md) | Modelo de trabajo, la IA en cada etapa, métricas, errores de la IA y cómo se detectaron, lo que hizo el humano, límites y lecciones. |
| [BITACORA.md](../BITACORA.md) | Diario por fase (0 a 7): qué se pidió, qué hizo cada agente, decisiones, verificación y problemas. |
| [`docs/bitacora/`](../bitacora/) | El reporte que dejó cada subagente al terminar (A1 a A10). |
| [Issues](https://github.com/ChrisDutary/ProyectoFinal_Topicos2/issues?q=is%3Aissue) y [PRs](https://github.com/ChrisDutary/ProyectoFinal_Topicos2/pulls?q=is%3Apr) | Un issue por fase con el agente responsable y la decisión humana; PRs de las fases que se hicieron en ramas. |

## Herramientas y modelo
- **Claude Code** (CLI de Anthropic) con el modelo **Claude Opus 5.5** (`claude-opus-5-5`), en la nube. El orquestador y
  los 14 lanzamientos de subagentes registrados (tipo `general-purpose`) usaron el mismo modelo.
- **Reglas y contexto en Markdown:** [`CLAUDE.md`](../../CLAUDE.md) (stack, seguridad, avisos de versión, forma de trabajo)
  y [`AGENTS.md`](../../AGENTS.md).
- **Skills:** `dataviz` y `design:ux-copy` (agente de reportes, Fase 5).
- **Pruebas en el navegador:** navegador integrado de Orca manejado desde la terminal (capturas y pruebas a 390 px).

## Equipo

| Agente | Rol | Fase |
|---|---|---|
| Orquestador | Plan, contratos, revisión, integración, pruebas end-to-end, commits y bitácora | 0–7 |
| A1 · Backend | Supabase, servicios, Server Actions, zod, fotos | 1 |
| A2 · Dominio + pruebas | Fechas, estados, esquema y reportes con TDD | 1 |
| A3 · Interfaz | Pantallas, calendario, alertas; luego sin emojis y avatares | 2, 5 |
| A4 · Reportes | Reportes, gráficos, panel y PDF; luego rediseño por mascota | 2, 5 |
| A5 · Calidad y docs | CI, SonarCloud, README, historias y manual | 1, 4, 5 |
| A6 · Ilustración | Logo, íconos y avatares | 5 |
| A7 · Inicio | Página de Inicio y panel dentro de Reportes | 6 |
| A8 · Compañera | Mascota compañera | 6 |
| A9 · Formulario | Datos opcionales y mascota principal | 6 |
| A10 · Cuidado | Guías de aseo con modales | 6 |

## Línea de tiempo

| Fecha | Fase | Agentes | Resultado |
|---|---|---|---|
| 08/12/2026 | 0 · Base | Orquestador | Proyecto, reglas y contratos (#1) |
| 08/12/2026 | 1 · Núcleo | A1, A2, A5 | Dominio con TDD, backend y CI (#2) |
| 08/12/2026 | 2 · Pantallas | A3, A4 | Interfaz, reportes y PDF (#3) |
| 09/12/2026 | 3a–3c | Orquestador | 17 pruebas end-to-end, Vercel y SonarCloud con Quality Gate OK (#4, #5, #6) |
| 09/12/2026 | 4 · Cierre | A5 | Manual y resumen de IA (#8) |
| 09/12/2026 | 5 · Diseño | A3, A4, A5, A6 | Identidad visual, avatares y reportes por mascota (#9, #10) |
| 10/12/2026 | 6 · Funciones nuevas | A7, A8, A9, A10 | Inicio, compañera, Cuidado y formulario, en rama aparte (#11, PR #16) |
| 10/12/2026 | 6b · Colores | Orquestador | Ajuste de Cuidado (#12, PR #17) |
| 10–11/12/2026 | 7 · Portada | Orquestador | Portada y compañera arrastrable (#13, PR #18) |
| 16/12/2026 | Entrega | Orquestador | Specs, CHANGELOG, arquitectura final, issues y PRs (#14) |

## Ejemplos de prompts del estudiante
- *"quiero agregar un nuevo tab y que ese sea como el landing page… me dices que opinas… dame ideas antes de empezar a
  ejecutar un plan"* → la IA propuso el contenido de Inicio y el estudiante agregó la compañera, el formulario y Cuidado.
- *"realiza otra rama y luego de hacer pruebas y q todo pase bien me dices y te apruebo el merge"* → a partir de ahí se
  trabajó siempre en ramas con aprobación humana.
- *"olvida lo del selector de idiomas entonces lo dejaremos para despues"* → decisión de alcance (#15).

## Lo que encontró la verificación (y no la IA a la primera)
- El merge de la Fase 6 se **detuvo** porque faltaba ejecutar la migración `0003` en producción.
- En la Fase 7, la prueba en el navegador encontró un panel que se salía **2 px** en el celular.
- Lista completa en [RESUMEN_USO_IA.md § 4](../RESUMEN_USO_IA.md#4-errores-de-la-ia-y-cómo-se-detectaron).
