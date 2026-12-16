# A7 · Página Inicio y panel de gráficas en Reportes

## Qué hice
- Nueva landing **`/inicio`** (tras iniciar sesión), sin gráficas:
  1. Saludo "Hola, {nombre}" (Clerk `currentUser().firstName`) y **una** frase de estado con color:
     rojo "Tienes N vacuna(s) vencida(s)" > ámbar "Tienes N vacuna(s) próxima(s) esta semana" > verde "Tus mascotas están al día".
  2. **Lo que toca:** vencidas (más atrasadas primero) + las que vencen en los próximos 7 días, máximo 5. Cada fila:
     avatar pequeño, vacuna, mascota, `EstadoBadge`, plazo en palabras ("Hoy", "En 3 días", "Venció hace 4 días") + fecha
     `dd/mm/aaaa` y botón **Registrar dosis** → `/mascotas/{id}/vacunas/nueva?vacuna={vacunaId}` (el formulario ya acepta
     `?vacuna=` para preseleccionar). Si no hay nada: mensaje positivo.
  3. **Mis mascotas:** tarjetas con `<AvatarMascota avatar>`, nombre, estado (peor estado de sus vacunas o "Sin vacunas") y
     próxima vacuna. Móvil: carrusel con `overflow-x-auto` + `snap-x` dentro de un contenedor `min-w-0` (no desborda la
     página a 390 px); desde `sm`: grid de 3/4 columnas. Última tarjeta "Agregar mascota" → `/mascotas/nueva`.
  4. **Accesos rápidos** (2×2 en móvil): Registrar vacuna (1 mascota → su formulario; varias → `/mascotas`), Nueva mascota,
     Ver calendario, Reportes y PDF.
  5. Sin mascotas: bienvenida con 3 pasos numerados y botón "Registrar mi primera mascota".
- **Panel de gráficas movido** a `/reportes/panel` (mismo contenido del antiguo dashboard: KPIs, dona de estados,
  próximas 30 días, gasto por mes y cumplimiento), con título "Panel de gráficas" y botón "Volver a reportes".
- **`/dashboard`** ahora solo hace `redirect("/inicio")` (las variables `NEXT_PUBLIC_CLERK_*_FALLBACK_REDIRECT_URL`
  siguen apuntando a `/dashboard`, así que el login sigue funcionando).
- **`/reportes`:** botón "Ver panel con gráficas" (ícono `panel`) en las acciones del encabezado, junto a "Descargar PDF".

## Archivos
| Archivo | Tipo |
|---|---|
| `src/lib/inicio/resumen.ts` | nuevo – lógica pura: `pendientesInicio`, `fraseEstado`, `textoPlazo`, `resumenMascotas`, `hrefRegistrarVacuna`, `hrefRegistrarDosis` |
| `src/lib/inicio/resumen.test.ts` | nuevo – 11 pruebas Vitest (usa `__fixtures__` del dominio) |
| `src/app/(app)/inicio/page.tsx` | nuevo – página (Suspense + contenido async) |
| `src/components/inicio/Saludo.tsx` | nuevo |
| `src/components/inicio/LoQueToca.tsx` | nuevo |
| `src/components/inicio/MisMascotas.tsx` | nuevo – carrusel/grid |
| `src/components/inicio/AccesosRapidos.tsx` | nuevo |
| `src/components/inicio/Bienvenida.tsx` | nuevo |
| `src/components/inicio/EsqueletoInicio.tsx` | nuevo – fallback de carga |
| `src/app/(app)/reportes/panel/page.tsx` | nuevo – antiguo dashboard |
| `src/app/(app)/dashboard/page.tsx` | reemplazado – `redirect("/inicio")` |
| `src/app/(app)/reportes/page.tsx` | cambio mínimo – botón al panel en el encabezado |

## Decisiones
- Datos con `cargarDatosReportes()` (una sola carga) y fotos con `urlsFotosFirmadas()` (como `mascotas/page.tsx`).
  `hoyISO()` se lee después de los datos dinámicos (regla de Cache Components).
- Las cuentas usan solo la **última** aplicación de cada (mascota, vacuna) (`ultimasAplicaciones`), igual que alertas.
- "Esta semana" = 0 a 7 días (`DIAS_SEMANA`); distinto de `DIAS_ALERTA` (15) del dominio, que sigue usándose para el
  `EstadoBadge` "Próxima". Por eso una vacuna a 10 días aparece como "Próxima" en su tarjeta pero la frase es verde.
- "Próxima vacuna" de cada mascota = la de `proxima_fecha` más temprana, aunque esté vencida (es lo siguiente a atender).
- `/dashboard` sin datos dinámicos: el `redirect()` no necesita `<Suspense>`. No pude confirmar con `npm run build`
  porque falla por un archivo en progreso de A8 (`src/components/companero/Companero.tsx` importa `./CompaneroFlotante`,
  que aún no existe). Si el build marcara algo en `/dashboard`, la alternativa es un `redirects()` en `next.config.ts`.
- `src/components/dashboard/*` siguen en uso por `/reportes/panel`; no se movieron.

## Verificación
`npm run typecheck`, `npm run lint` y `npm test` (29 archivos, 358 pruebas) pasan.
