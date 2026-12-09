# Bitácora del proyecto · uso de IA

Registro de lo que hizo cada agente, los cambios y las decisiones, fase por fase.
Sirve para entender cómo funciona el proyecto y para documentar el uso de IA generativa.

---

## Fase de planificación · 2026-12-08

**Agente:** Orquestador (Claude Code, Claude Opus 5.5)

**Qué se hizo**
- Se analizaron `Etapa2_Problema_Outcome.md`, `Etapa2_Arquitectura.png` y el prompt del proyecto.
- Se detectaron diferencias entre documentos (foto, Excel, tabla `usuarios`, GitHub Actions) y se resolvieron con el estudiante.
- Se propuso la estructura de carpetas, el equipo de agentes y el plan de fases → `PLAN.md`.
- Se escribió el script SQL con datos semilla → `0001_esquema_inicial.sql`.

**Decisiones**
- Repo público. Acceso a datos solo desde el servidor filtrando por `userId` de Clerk; RLS activo sin políticas.
- Foto de mascota opcional (Supabase Storage, bucket privado). Exportación solo PDF.
- Catálogo ampliado con `codigo`, `dosis_iniciales` e `intervalo_inicial_semanas` para modelar la serie de cachorros.
- `user_id` duplicado en `vacunas_aplicadas` para filtrar y reportar sin JOIN.
- Equipo: subagentes de Claude Code coordinados por un orquestador.

**Revisión humana:** pendiente de aprobación del estudiante.
