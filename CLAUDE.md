@AGENTS.md

# Reglas del equipo de agentes · VacuPet (ProyectoFinal_Topicos2)

Proyecto final de Tópicos Especiales II (UTP). App web de control de vacunas para mascotas.
Todo el código, comentarios, UI y documentación van **en español**.

## Stack (no cambiar)
Next.js 16 (App Router, `src/`) · TypeScript estricto · Tailwind 4 · Clerk Core 3 · Supabase · zod 4 ·
Recharts 3 · @react-pdf/renderer · Vitest 5.

## Avisos de versión (tu conocimiento puede estar desactualizado)
- **Next 16:** el middleware se llama `src/proxy.ts`. Lee `node_modules/next/dist/docs/` antes de usar APIs que no conozcas.
  `params` y `searchParams` de páginas son **Promise** (usar `await`). Hay tipos globales `PageProps<"/ruta">` y `LayoutProps<"/ruta">`.
- **Cache Components activado** (`cacheComponents: true` en `next.config.ts`): todo acceso a datos dinámicos
  (`auth()`, `currentUser()`, servicios, `searchParams`) debe estar dentro de un `<Suspense>` o el build falla.
  Patrón: la página exporta un componente que renderiza `<Suspense fallback={...}><Contenido /></Suspense>` y
  `Contenido` es async y carga los datos. Lee `node_modules/next/dist/docs/` sobre Cache Components antes de empezar.
- **UI compartida:** usa `src/components/ui` (botones, tarjetas, `EstadoBadge`, `AvisoReferencial`, formato de fecha
  `dd/mm/aaaa` y moneda `B/.`). Tema claro, color principal emerald, mobile-first.
- **Sin emojis en la UI (Fase 5):** logo, íconos y avatares salen de `src/components/marca` (`<Logo/>`, `<Icono nombre=…/>`,
  `<AvatarIlustrado/>`). Estilo minimalista **lineal**: trazo `currentColor`, sin relleno. Imagen de mascota: siempre
  `<AvatarMascota url nombre especie avatar tamano/>` (foto si hay; si no, avatar ilustrado). Catálogo en `src/lib/marca/avatares.ts`.
- **Clerk Core 3:** `<SignedIn>/<SignedOut>` ya NO existen → usar `<Show when="signed-in">`. `auth()` es async y se importa de `@clerk/nextjs/server`.
- **zod 4:** `z.email()`, `z.iso.date()`, `error` en vez de `message`/`errorMap`.

## Arquitectura y seguridad (obligatorio)
- El navegador **nunca** habla con Supabase. Solo el servidor, con `getSupabase()` de `src/lib/supabase/servidor.ts`.
- Todo servicio / Server Action empieza con `const userId = await requireUserId()` (`src/lib/auth.ts`)
  y **toda consulta filtra por `user_id = userId`** (también al leer por id, actualizar y borrar).
- Validar toda entrada del usuario con zod en el servidor (`src/lib/validacion/`).
- `proxima_fecha` la calcula SIEMPRE el servidor con `src/lib/dominio/fechas.ts`, nunca el cliente.
- Lógica de negocio = funciones **puras** en `src/lib/dominio/` con pruebas Vitest al lado (`*.test.ts`).

## Contratos
- Tipos: `src/types/database.ts` (filas de BD) y `src/types/dominio.ts` (dominio). No los cambies sin avisar al orquestador.
- Firmas de dominio: `src/lib/dominio/*.ts`. Si necesitas algo nuevo, agrégalo y repórtalo.
- Esquema SQL: `supabase/migrations/0001_esquema_inicial.sql`.

## Forma de trabajo
- Cada agente trabaja **solo en sus carpetas asignadas**. Si necesitas tocar otra, dilo en tu reporte.
- **No** instales librerías ni modifiques `package.json`; si necesitas una, explícalo en tu reporte.
- **No** hagas commits ni push: el orquestador integra y versiona.
- Antes de terminar, deben pasar: `npm run typecheck`, `npm run lint` y `npm test`.
- Al terminar, escribe tu sección en `docs/bitacora/<agente>.md`: qué hiciste, archivos creados/cambiados,
  decisiones y cómo se usa lo que construiste. El orquestador la integra en `docs/BITACORA.md`.

## Comandos
`npm run dev` · `npm run typecheck` · `npm run lint` · `npm test` · `npm run coverage` · `npm run build`
