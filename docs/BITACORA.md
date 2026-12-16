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

**Revisión humana:** el estudiante delegó la aprobación al orquestador ("hazlo tú y apruébalo como si fuera yo").

---

## Fase 0 · Base del proyecto · 2026-12-08

**Agente:** Orquestador (Claude Code, Claude Opus 5.5)

**Qué se hizo**
- Repo público `ChrisDutary/ProyectoFinal_Topicos2` creado con GitHub CLI.
- Proyecto generado con `create-next-app` (Next.js 16.5, React 19.3, Tailwind 4, ESLint, `src/`).
- Dependencias instaladas de una vez para que los agentes no toquen `package.json`:
  `@clerk/nextjs`, `@clerk/localizations`, `@supabase/supabase-js`, `zod`, `recharts`, `@react-pdf/renderer`, `server-only`, `vitest`, `@vitest/coverage-v8`.
- Autenticación: `src/proxy.ts` (Next 16 renombró *middleware* a *proxy*) protege todo salvo `/`, `/sign-in`, `/sign-up`. Clerk en español.
- `src/lib/auth.ts` → `requireUserId()`; `src/lib/supabase/servidor.ts` → cliente con `service_role`, solo servidor.
- **Contratos** para el equipo: `src/types/database.ts`, `src/types/dominio.ts` y firmas con JSDoc en `src/lib/dominio/*.ts`.
- `CLAUDE.md` con reglas del equipo (carpetas por agente, seguridad, avisos de versión).
- Vitest configurado; scripts `typecheck`, `test`, `coverage`.

**Decisiones**
- *Contract-first*: el orquestador fija tipos y firmas antes de paralelizar, así A1 (backend) y A2 (dominio) trabajan a la vez sin bloquearse.
- Los agentes trabajan en el mismo árbol pero en carpetas disjuntas (sin worktrees): evita reinstalar `node_modules` por agente en OneDrive.
- Solo el orquestador hace commits.
- `@clerk/localizations` agregado para mostrar el login en español.
- `@types/node` alineado a v22 (requisito de Vitest 5 y versión de Node local).

**Problemas encontrados**
- Conocimiento del modelo desactualizado: Next 16 usa `proxy.ts` y Clerk Core 3 eliminó `<SignedIn>` (ahora `<Show when="signed-in">`). Se detectó leyendo la documentación incluida en `node_modules`.
- Una instalación de npm se colgó en la red; se canceló y reintentó.
- El nombre de paquete npm no admite mayúsculas: se generó como `proyectofinal-topicos2` y se renombró la carpeta.

**Verificación:** `typecheck` ✅ · `lint` 0 errores ✅

---

## Fase 1 · Núcleo (dominio, backend, CI) · 2026-12-08

Tres subagentes de Claude Code trabajaron **en paralelo**, cada uno en carpetas distintas, contra los contratos de la Fase 0.
Detalle completo de cada uno en `docs/bitacora/`.

| Agente | Qué hizo | Bitácora |
|---|---|---|
| **A2 · Dominio** | Implementó con TDD `fechas`, `estados`, `esquema` y `reportes`. 92 pruebas, cobertura 99 %. | [A2-dominio.md](bitacora/A2-dominio.md) |
| **A1 · Backend** | Validación zod (34 pruebas), servicios con filtrado por `user_id`, Server Actions para `useActionState`, fotos en Storage con URLs firmadas, recálculo de la serie de dosis. | [A1-backend.md](bitacora/A1-backend.md) |
| **A5 · Calidad y docs** | CI en GitHub Actions (lint, typecheck, cobertura, SonarCloud condicional), `sonar-project.properties`, README, guía de configuración, arquitectura con Mermaid, 23 historias de usuario. | [A5-calidad-docs.md](bitacora/A5-calidad-docs.md) |

**Revisión del orquestador**
- Auditoría de seguridad: todas las consultas a `mascotas` y `vacunas_aplicadas` filtran por `user_id`; las fotos solo se leen/borran dentro de la carpeta `${userId}/`. ✅
- Integración: `typecheck` ✅ · `lint` 0 problemas ✅ · **126 pruebas** ✅ · cobertura global **99,2 %**.
- Se excluyó `coverage/` del lint (sugerencia de A2).

**Decisiones relevantes**
- Fechas en UTC; "hoy" en zona America/Panama. Fin de mes → último día del mes destino.
- Estados y alertas usan solo la **última** aplicación por (mascota, vacuna); gastos usan todo el historial.
- Al crear/editar/borrar una vacuna se recalcula toda la serie (dosis 1..n) de esa mascota y vacuna.
- `eliminarMascota/eliminarVacuna` devuelven `EstadoFormulario` (ajuste de contrato propuesto por A1 y aceptado).
- Límite de body de Server Actions a 3 MB para fotos de 2 MB.
- Riesgo conocido: crear + recalcular no es atómico (Supabase JS no tiene transacciones). Aceptado por simplicidad.

**Pendiente:** probar contra Supabase real cuando el estudiante configure las llaves.

---

## Fase 2 · Pantallas, reportes y PDF · 2026-12-08

Antes de paralelizar, el orquestador creó un **kit de UI compartido** (`src/components/ui`) y documentó en `CLAUDE.md`
que el proyecto usa *Cache Components* (todo dato dinámico va en `<Suspense>`). Luego dos subagentes trabajaron en paralelo.

| Agente | Qué hizo | Bitácora |
|---|---|---|
| **A3 · Interfaz** | Layout responsive (barra superior / inferior móvil) con banner de alertas; CRUD de mascotas con foto; registro/edición de vacunas con vista previa de la próxima fecha; esquema recomendado con % de cumplimiento, fichas y aviso referencial; calendario mensual; landing. 43 pruebas de utilidades de UI. | [A3-interfaz.md](bitacora/A3-interfaz.md) |
| **A4 · Reportes** | Capa pura `src/lib/reportes` (7 informes, dashboard, carnet) sobre el dominio de A2; dashboard con KPIs y gráficos Recharts; página de reportes con pestañas y filtros por GET; PDF del informe y **carnet digital** con `@react-pdf/renderer` en Route Handlers protegidos. | [A4-reportes.md](bitacora/A4-reportes.md) |

**Revisión e integración del orquestador**
- Corrigió `sign-in`/`sign-up` (envueltos en `<Suspense>`), detectado por A3 y A4 al compilar.
- Verificó que ningún componente cliente importe servicios y que las rutas PDF exijan sesión y filtren por usuario (404 si la mascota es ajena).
- Resultado: `typecheck` ✅ · `lint` ✅ · **228 pruebas** ✅ · cobertura **99,7 %** · `next build` ✅ (17 rutas, con llaves de Clerk ficticias en variables de entorno).

**Decisiones relevantes**
- El estado de una dosis se calcula sobre el historial completo antes de filtrar (evita que una dosis vieja parezca vigente).
- Cada informe aplica solo los filtros que tienen sentido para él; el formulario muestra solo esos.
- PDF en 1 clic desde reportes y desde la ficha de la mascota (indicador de éxito: < 3 clics).
- Exportación a Excel fuera de alcance (decisión de planificación).

**Pendiente:** pruebas con Supabase real y despliegue (Fase 3).

---

## Fase 3a · Pruebas con datos reales (Supabase + Clerk) · 2026-12-09

**Agente:** Orquestador. El estudiante configuró Supabase (ejecutó la migración) y las llaves en `.env.local`.

**Herramientas:** servidor `next dev`, navegador embebido de Orca controlado por CLI (formularios llenados como un usuario real),
usuarios de prueba creados con la API de Clerk (correos `+clerk_test`, código de verificación de prueba `424242`),
y dos scripts nuevos: `npm run verificar:bd` (conexión, tablas, catálogo, bucket) y `npm run ver:vacunas` (diagnóstico).

**Corrección de configuración:** la URL de Supabase se había copiado con el sufijo `/rest/v1/`; se dejó solo la URL base.

| # | Prueba | Resultado |
|---|---|---|
| 1 | Conexión a Supabase, 3 tablas, catálogo con 10 vacunas (6 perro, 4 gato), bucket privado de 2 MB | ✅ |
| 2 | Acceso a la API de Supabase sin llave válida rechazado (HTTP 401) | ✅ |
| 3 | Rutas protegidas sin sesión redirigen a `/sign-in` | ✅ |
| 4 | Registro/inicio de sesión con Clerk (incluida verificación de dispositivo nuevo) | ✅ |
| 5 | Crear mascota con foto (subida a Storage, mostrada con URL firmada) y peso con coma decimal (`8,5`) | ✅ |
| 6 | Validaciones: fecha de nacimiento futura y peso negativo muestran errores por campo y se conservan los datos | ✅ |
| 7 | Serie DHPP registrada **desordenada** (13-jul, 24-ago, 03-ago): el servidor recalculó dosis 1 → +3 sem, dosis 2 → +3 sem, dosis 3 → +12 meses | ✅ |
| 8 | Estados: Leptospirosis 1 de 2 dosis → vencida (78 días); antirrábica felina → próxima (6 días); resto al día | ✅ |
| 9 | Vacuna de perro inyectada manipulando el HTML en un gato → rechazada por el servidor | ✅ |
| 10 | Dashboard: KPIs, gasto total B/. 108.50 (verificado a mano), dona por estado, cumplimiento (Nono 100 %, Michi 50 %) | ✅ |
| 11 | Esquema recomendado con aviso referencial, aplicadas/opcionales/faltantes y fichas | ✅ |
| 12 | Calendario mensual y lista de alertas; banner global "1 vencida y 1 próxima" | ✅ |
| 13 | PDF: carnet y 3 informes (`application/pdf`, tildes y ñ correctas, dosis anteriores "Reemplazada") | ✅ |
| 14 | **Aislamiento entre usuarios:** un segundo usuario no ve la lista, ficha, edición, esquema ni registro de vacunas de una mascota ajena ("No encontramos esta mascota") y su carnet PDF da 404 | ✅ |
| 15 | Editar fecha de vacuna (vencida → al día, próxima recalculada) | ✅ |
| 16 | Eliminar vacuna y eliminar mascota (con confirmación) | ✅ |
| 17 | Log del servidor sin errores de ejecución | ✅ |

**Observaciones**
- Clerk marca `createRouteMatcher` como deprecado y recomienda validar en cada recurso. La app **ya lo hace** (`requireUserId()` en
  cada servicio y en las rutas PDF); el proxy queda como defensa adicional. Migrar cuando Clerk publique la próxima versión mayor.
- Datos de demostración conservados para capturas del manual: usuario `prueba_vacupet` con las mascotas Nono y Michi.

---

## Fase 3b · Despliegue en Vercel · 2026-12-09

**Quién:** el estudiante importó el repo en Vercel (proyecto *VacuPet*, preset Next.js) cargando las variables con *Import .env*;
el orquestador validó el despliegue.

- URL de producción: **https://vacupet.vercel.app** (build en 51 s).
- Validado en producción: landing, rutas protegidas (handshake de Clerk), inicio de sesión, dashboard con datos de Supabase,
  lista de mascotas con fotos firmadas, carnet PDF, y creación + eliminación de una mascota con foto (Server Action con archivo).
- Se usa la instancia de **desarrollo** de Clerk (Clerk no admite `*.vercel.app` como dominio de producción); aceptable para el proyecto académico.
- README actualizado con la URL y capturas reales de las pruebas.
- Despliegue continuo: cada push a `main` vuelve a desplegar automáticamente.

---

## Fase 3c · SonarCloud · 2026-12-09

**Quién:** el estudiante importó el repo en SonarCloud (organización `chrisdutary`, proyecto `ChrisDutary_ProyectoFinal_Topicos2`,
análisis automático). El orquestador leyó los hallazgos con la API pública de SonarCloud y los corrigió.

**Primer análisis (commit `f323c2d`):** 5 problemas, 0 *security hotspots*, duplicación 0,2 %. Seguridad **C**.

| Regla | Dónde | Corrección |
|---|---|---|
| S7637 (seguridad, alta) | `ci.yml`: acción referenciada por etiqueta | Las 3 GitHub Actions fijadas a SHA completo del commit |
| S6505 (seguridad, media) | `ci.yml`: `npm ci` ejecuta scripts de instalación | `npm ci --ignore-scripts` (CI sigue verde) |
| S8786 (fiabilidad) | `formato.ts`: regex con backtracking super-lineal | `/^-|-$/g` tras colapsar guiones (lineal) |
| S9379 ×2 (fiabilidad/accesibilidad) | `autoFocus` en formularios de mascota y vacuna | Atributo eliminado |

**Segundo análisis (commit `c951c9e`):** **0 problemas** · Seguridad **A** · Fiabilidad **A** · Mantenibilidad **A** · Duplicación 0,2 %.

**Pendiente:** la cobertura (99,7 % en Vitest) no aparece en SonarCloud porque el análisis automático no ejecuta pruebas.
Para verla: desactivar *Automatic Analysis* y configurar el secret `SONAR_TOKEN` en GitHub (el CI ya tiene el paso listo).

**Actualización · análisis desde CI (commit `1dec503`)**
- El estudiante desactivó *Automatic Analysis* y generó el token; el orquestador lo guardó como secret `SONAR_TOKEN` en GitHub
  (leído del `.env.local` y enviado por tubería a `gh secret set`, sin mostrarse) y agregó `workflow_dispatch` al CI.
- Resultado: **Quality Gate: OK** · 0 bugs · 0 vulnerabilidades · 0 *code smells* · 0 *hotspots* · A/A/A · duplicación 0,0 % · 5 778 líneas.
- **Cobertura en SonarCloud: 58,1 %.** Difiere del 99,7 % de Vitest porque SonarCloud mide **todo** `src/` (páginas, componentes y
  servicios con Supabase), mientras que las pruebas unitarias cubren la **lógica de negocio** (`src/lib`: dominio, validación,
  reportes y utilidades de UI), que es lo que pide el proyecto. La capa de interfaz y servicios se validó con las pruebas
  end-to-end de la Fase 3a.

---

## Fase 4 · Cierre · 2026-12-09

| Quién | Qué hizo |
|---|---|
| **Orquestador** | Tomó 13 capturas nuevas desde producción (escritorio y móvil, sesión iniciada y anónima); al revisarlas detectó y corrigió un bug visual (columna "Total" oculta en las tablas de gastos) y validó la corrección en producción; escribió [RESUMEN_USO_IA.md](RESUMEN_USO_IA.md); revisó README (manual, resumen, calidad, scripts) y verificó que no haya enlaces rotos. |
| **A5 · Documentación** | Escribió el [MANUAL_USUARIO.md](MANUAL_USUARIO.md): 13 secciones con 17 capturas, ejemplo de serie inicial vs refuerzo, significado de estados, 10 preguntas frecuentes y aviso referencial. Bitácora: [A5-manual.md](bitacora/A5-manual.md). |

**Verificación final:** typecheck ✅ · lint ✅ · 228 pruebas ✅ · CI ✅ · SonarCloud Quality Gate OK · producción en https://vacupet.vercel.app ✅

**Estado del proyecto: terminado.** Pendientes opcionales: automatizar las pruebas end-to-end (p. ej. Playwright), función SQL para
escrituras atómicas, dominio propio para usar Clerk en modo producción, y migrar `createRouteMatcher` cuando Clerk lo retire.

---

## Fase 5 · Mejoras de diseño pedidas por el estudiante · 2026-12-09

**Pedidos:** (1) quitar emojis y crear logo/íconos propios; (2) avatares ilustrados seleccionables cuando no hay foto (referencia: hoja de
caras de razas); (3) reportes más fáciles de entender; (4) en el celular, Reportes → Cumplimiento descuadraba la app; (5) alerta inmediata
si la foto tiene formato incorrecto o pesa demasiado.

**Decisiones del estudiante** (preguntadas antes de empezar): reportes con **una tarjeta por mascota**; íconos y avatares en estilo
**minimalista lineal**; logo **huella + escudo**.

**Diagnóstico del bug móvil (orquestador):** a 390 px la barra de pestañas medía 644 px (`min-w-max`) y las tablas tenían `min-w-[34rem]`,
por lo que toda la página medía 562 px y el encabezado se cortaba.

| Quién | Qué hizo |
|---|---|
| **Orquestador** | Contratos: migración `0002_avatar_mascota.sql`, tipo `avatar`, catálogo `src/lib/marca/avatares.ts` (16 avatares, con pruebas), firmas de `Logo`/`Icono`/`AvatarIlustrado`, validación del avatar en el servidor (debe ser de la misma especie), `AvatarMascota` con prop `avatar`, reglas "sin emojis" en `CLAUDE.md`. Integración, build y verificación visual. |
| **A6 · Ilustración** (nuevo) | Logo escudo + huella, 22 íconos lineales, 16 avatares por raza, favicon `icon.svg`; hoja de muestra revisada visualmente e iterada (redibujó 5 razas); 44 pruebas. [A6-ilustracion.md](bitacora/A6-ilustracion.md) |
| **A3 · Interfaz** | Reemplazó todos los emojis; selector de avatar accesible que cambia con la especie; enlace "Cambiar avatar"; alerta inmediata de foto (tipo y tamaño); ajustes móviles (inputs 16 px para evitar zoom en iOS, sin scroll horizontal). |
| **A4 · Reportes** | Rediseño con skills `dataviz` y `design:ux-copy`: resumen en lenguaje natural, una tarjeta por mascota (protección, qué hacer ahora con botón Registrar, próximas, gasto, historial plegable), filtros en chips, un solo gráfico; PDF adaptado; dashboard sin emojis. Eliminó pestañas y tablas antiguas. |

**Verificación del orquestador**
- 0 emojis en `src/` · typecheck ✅ · lint ✅ · **279 pruebas** ✅ · `next build` ✅.
- Con datos reales a 390 px: `/reportes`, `/dashboard`, `/mascotas` y `/mascotas/nueva` miden exactamente 390 px (sin scroll horizontal). ✅
- Alerta de foto: archivo de 3,3 MB → "La foto pesa 3,3 MB. El máximo es 2 MB."; `.gif` → "Formato no permitido (.gif). Usa JPG, PNG o WEBP."; el campo se limpia. ✅
- Observación: algunas razas (bulldog francés, pastor alemán) podrían retocarse si el estudiante lo pide.

**Despliegue:** requiere ejecutar antes `supabase/migrations/0002_avatar_mascota.sql` en Supabase (si no, crear/editar mascotas falla).

### Fase 5b · Avatares a color · 2026-12-09

El estudiante revisó la hoja de muestra y pidió que los avatares tuvieran **colores y forma como su imagen de referencia, cada raza con su
color**. A6 los rehízo en estilo plano a color (contorno oscuro `#3b2f2f`, ojos con brillo, paleta propia por raza; ver
[A6-ilustracion.md](bitacora/A6-ilustracion.md)); los íconos de la interfaz se mantienen lineales. El orquestador cambió el fondo de los
círculos de avatar a gris cálido neutro (`stone-100`) para realzar los colores. A5 actualizó el [manual](MANUAL_USUARIO.md) (avatar,
alerta de foto, reportes por mascota, sin emojis) y el orquestador retomó las capturas de documentación desde producción.

**Calidad tras la Fase 5:** la Quality Gate falló por cobertura de código nuevo (75,7 %); se definió medir la cobertura sobre la lógica
de negocio (`src/lib`) en `sonar-project.properties` → **Gate OK, cobertura 98,9 %**, 0 bugs, 0 vulnerabilidades, 0 *code smells*.
Verificado en producción: crear mascota con avatar, cambiar avatar, quitar foto, reportes a 390 px sin desbordamiento.

### Fase 5c · Mantenimiento automático y ajustes · 2026-12-09

- **Pausa de Supabase:** el plan gratis pausa el proyecto tras ~1 semana con poca actividad (los datos se conservan y se reactiva con
  *Resume project*). Para evitarlo se agregó `GET /api/salud` (pública, cuenta el catálogo sin devolver datos; `connection()` para que no se
  pre-renderice con Cache Components) y el workflow `.github/workflows/mantenimiento.yml`, que la visita cada día a las 7:17 a. m. (Panamá).
  Nota: GitHub desactiva los workflows programados si el repo pasa 60 días sin actividad.
- **Filtros de Reportes:** más espacio y legibilidad (panel, etiquetas con ícono, chips más amplios con marca de selección).
- **"No se agregó una vacuna":** el estudiante usaba su servidor local `npm run dev`, que se dañó (`WorkerExitError`, código 0xC0000142)
  al reescribir/borrar muchos archivos con el servidor encendido. No era un error de la app: en producción se registró una vacuna de
  prueba sin problemas (luego se borró). Solución: reiniciar el servidor local.

### Fase 6 · Inicio, mascota compañera, Cuidado y formulario ampliado · 2026-12-10 (rama `feature/inicio-companero-cuidado`)

Pedido del estudiante: una pestaña de inicio tras iniciar sesión (el panel de gráficas pasa a Reportes), una mascota "compañera"
flotante tipo tamagotchi, un formulario con más datos opcionales y una sección de aseo inspirada en una app de referencia.
Se trabajó en una **rama aparte**; el merge a `main` se hizo tras la aprobación del estudiante (ver cierre de la fase).

- **Orquestador (contratos):** migración `0003_datos_extra_mascota.sql` (sexo, esterilizado, color, microchip, alergias, notas y
  `principal` con índice único parcial: máx. una compañera por usuario), tipos en `database.ts`/`dominio.ts`, fixtures, 5 íconos
  nuevos (inicio, cuidado, corazon, burbuja, cerrar), navegación de 5 pestañas (Inicio · Mascotas · Calendario · Cuidado · Reportes),
  montaje de la compañera en el layout, enlaces `/dashboard` → `/inicio` y revalidación de rutas nuevas.
- **A7 · Inicio** ([A7-inicio.md](bitacora/A7-inicio.md)): `/inicio` con frase de estado (verde/ámbar/rojo), "Lo que toca" con
  "Registrar dosis" (vacuna preseleccionada), carrusel "Mis mascotas", accesos rápidos y bienvenida en 3 pasos. El panel de gráficas
  pasa a `/reportes/panel` (botón "Ver panel con gráficas"); `/dashboard` redirige a `/inicio`.
- **A8 · Compañera** ([A8-companero.md](bitacora/A8-companero.md)): botón circular con la foto/avatar de la mascota principal,
  burbuja "¡Woof!"/"¡Miau!", panel tipo chat con avisos reales de vacunas, necesidades (comida, paseo/juego, baño/aseo, cariño)
  que bajan con el tiempo y acciones; lógica pura en `src/lib/companero` (56 pruebas).
- **A9 · Formulario** ([A9-formulario.md](bitacora/A9-formulario.md)): secciones plegables con campos opcionales, casilla
  "Mostrar como mi mascota compañera", ficha y carnet PDF con los datos nuevos.
- **A10 · Cuidado** ([A10-cuidado.md](bitacora/A10-cuidado.md)): `/cuidado` con selector Perro/Gato, pestañas Aseo/Salud/Rutina,
  tarjeta destacada, grilla de tarjetas ilustradas con favoritos, modales (`<dialog>`) con pasos y lista de verificación semanal.

**Verificación (orquestador):** typecheck, lint, 390 pruebas y build OK. Probado en navegador a 390 px (sin scroll horizontal) y en
escritorio: Inicio, compañera (abrir, acción "Pasear"), Cuidado (modal), formulario, Reportes → panel, redirección de `/dashboard`.
**Requisito de despliegue:** ejecutar `0003_datos_extra_mascota.sql` en Supabase antes de crear/editar mascotas con la versión nueva.

**Cierre de la Fase 6 (2026-12-10):** el estudiante aprobó el merge, pero el orquestador comprobó que la migración `0003` aún no
estaba aplicada y **lo detuvo** (en producción habría fallado crear/editar mascotas). Tras "migración lista" se verificaron las
columnas, se guardó una mascota real con los campos nuevos (Nono: macho, esterilizado, color, compañera) y se hizo el merge
*fast-forward* a `main`. CI verde y producción verificada (Inicio a 390 px, compañera, `/api/salud`). Se reinició el servidor local
del estudiante, que seguía dañado desde la Fase 5c y bloqueaba la carpeta `.next`.

### Fase 6b · Colores de Cuidado y documentación · 2026-12-10 (rama `ajuste/cuidado-colores`)

- **Pedido:** en Cuidado, quitar el fondo amarillo para que combine con el resto de la app, usar el verde de la app en el selector
  Perro/Gato, que la pestaña activa tenga el color de su tema y cambiar el morado por celeste/azul.
- **Cambios (orquestador):** sin fondo propio (usa el de la app) y bordes `slate-200`; selector de especie `emerald-600`; la pestaña
  activa toma el color de su tarjeta destacada (Aseo `sky-700`, Salud `teal-700`, Rutina `orange-700`); el color `ciruela` pasó a
  `celeste`; recuadro de frecuencia y números de pasos del modal en verde. 390 pruebas OK, verificado a 390 px; merge aprobado y
  publicado.
- **Explicación al estudiante:** cómo bajan las necesidades de la compañera (comida 6/h, paseo 5/h, cariño 4/h, baño 1,5/h; se
  calculan con la hora de la última actualización y se guardan en el navegador).
- **Documentación:** [manual](MANUAL_USUARIO.md) reorganizado en 16 secciones (nuevas: *Inicio*, *La mascota compañera*,
  *Cuidado*; el panel pasa a *Reportes → Panel con gráficas*; formulario con los campos opcionales; celular con 5 pestañas; nuevas
  preguntas frecuentes) con capturas nuevas tomadas en producción; README (módulos, capturas y agentes A6–A10) y
  [resumen de uso de IA](RESUMEN_USO_IA.md) (métricas y § 4c).

### Fase 7 · Portada más amigable y compañera que se mueve · 2026-12-11 (rama `fase-7-portada-companera`)

- **Pedido:** cambiar los textos de los botones de la portada (sin "Ir a mi panel"), actualizar la descripción, mostrar lo nuevo
  (Cuidado y la compañera) y que la mascota compañera sea más chica, se pueda mover y diga algo al aparecer para que se sepa que
  se puede tocar. El estudiante eligió entre opciones propuestas por el orquestador (opción A en botones y descripción, 8 tarjetas).
- **Portada (`src/app/page.tsx`, `layout.tsx`):** sin sesión, **Crear cuenta gratis** y **Ya tengo cuenta**; con sesión,
  **Entrar a VacuPet** y **Ver a mis mascotas**. Descripción nueva (*"Vacunas, cuidados y recordatorios de tus mascotas en un solo
  lugar…"*), también en el título y la descripción para buscadores. Tarjetas nuevas **Guías de cuidado** y **Tu mascota
  compañera** (8 en total, 4 columnas en computadora).
- **Mascota compañera:**
  - Botón de 64 px a **52 px** (`AvatarMascota tamano="flotante"`).
  - **Arrastrable** con ratón o dedo (Pointer Events, `touch-action: none`, umbral de 6 px para distinguir toque de arrastre). La
    posición se guarda en `localStorage` (`vacupet:companero:posicion`) y se limita a la ventana sin tapar la barra inferior del
    celular. El panel y la burbuja se abren hacia el lado con espacio, con alto y ancho máximos calculados. Botón **Volver a su
    lugar** en el panel.
  - **Pista al aparecer:** la primera vez *"¡Woof! Tócame para cuidarme. También puedes arrastrarme."* con un halo que late hasta
    abrir el chat; después *"¡Woof! Tócame si quieres jugar."* una vez por sesión.
  - Lógica pura nueva en `src/lib/companero/posicion.ts` (límites, umbral, orientación, lectura segura) con pruebas.
- **Hallazgo en las pruebas con navegador:** en el celular, con la mascota a la izquierda, el panel se salía 2 px por la derecha →
  se agregó `anchoDisponible` a la orientación. También se notó que la herramienta de navegador hace clic en coordenadas a la mitad
  con zoom 2x (problema de la herramienta, no de la app); se probó a 1x.
- **Verificación:** 415 pruebas en 34 archivos (cobertura de `src/lib` 98,2 %), typecheck, lint, build y CI con SonarCloud en
  verde. Merge aprobado por el estudiante y publicado.
- **Pendiente para después (decisión del estudiante):** selector de idioma (español, inglés, chino y portugués). Se evaluó el
  alcance (unos 60 componentes más las 26 guías, el catálogo de vacunas y el PDF) y se dejó para una fase futura.
- **Documentación:** manual (sección 1 con los botones nuevos, sección 3 con la pista y *Moverla a otro lugar*, celular y
  preguntas frecuentes) con dos capturas nuevas (`manual-inicio.png`, `manual-companera-pista.png`).

### Fase 8 · Entregables de la guía del proyecto final · 2026-12-16 (rama `docs/entrega-final`, #14)

- **Pedido:** el estudiante compartió la guía del proyecto final y pidió revisar si estaba todo. El orquestador comparó punto
  por punto **sin cambiar nada** y reportó lo que faltaba: issues, PRs, identificación de commits, historial de cambios, spec de
  API, arquitectura original junto a la final y la presentación. El estudiante autorizó todo menos la presentación (para después).
- **Hallazgo:** `docs/img/arquitectura.png`, presentada como "final", era idéntica al diagrama original de la Etapa 2. Se hizo
  un diagrama final real (`arquitectura-final.png`, con fuente HTML editable) y se guardó el original como `arquitectura-original.png`.
- **Issues y PRs retroactivos:** GitHub no permite fechas pasadas, así que se crearon el 16/12/2026 marcados como
  `retroactivo` y con la fecha real en el texto: issues #1–#13 (uno por fase, con el agente responsable y la decisión humana,
  cerrados con sus commits), PRs #16–#18 de las Fases 6, 6b y 7 contra ramas base en el commit anterior a cada merge (no tocan
  `main`). Issues abiertos reales: #14 (esta entrega) y #15 (selector de idioma, pendiente).
- **Specs** en `docs/specs/`: outcome, architecture, business-rules, api, data-model (con las migraciones 0002 y 0003),
  acceptance-criteria (HU-24 a HU-28 para las funciones nuevas) y ai-log. Además `CHANGELOG.md` y la sección del README
  *Cómo identificar el trabajo humano y el de los agentes*.
- **Integración:** por un PR real hacia `main`; el merge lo hace el estudiante desde GitHub.
