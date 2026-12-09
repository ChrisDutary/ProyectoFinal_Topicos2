# Bitácora · A3 Interfaz

## Qué hice
Construí las pantallas de VacuPet (salvo dashboard y reportes): layout con navegación responsive y banner de
alertas, CRUD de mascotas, historial y registro de vacunas, esquema recomendado, calendario mensual y una landing
mejorada. Toda la lógica de presentación que no existía (edad legible, grilla del mes, numeración de dosis,
textos de días, vista previa de próxima fecha) quedó en funciones **puras** en `src/lib/ui/` con pruebas Vitest.

Patrón usado en todas las páginas (Cache Components): la página exportada es síncrona y renderiza
`<Suspense fallback={esqueleto}><Contenido params/searchParams /></Suspense>`; `Contenido` es async, hace
`await params` / servicios y llama `hoyISO()` **después** de un acceso dinámico (o tras `await connection()`).
Los componentes cliente nunca llaman `new Date()`: reciben `hoy` desde el servidor.

## Rutas
| Ruta | Archivo | Qué muestra |
|---|---|---|
| layout `(app)` | `src/app/(app)/layout.tsx` | Barra superior (escritorio), barra inferior fija (móvil), `UserButton`, enlace "saltar al contenido", banner de alertas |
| `/mascotas` | `mascotas/page.tsx` | Tarjetas con foto firmada o emoji 🐶/🐱, especie, raza, edad legible, nº de vencidas/próximas; estado vacío con CTA |
| `/mascotas/nueva` | `mascotas/nueva/page.tsx` | Formulario de mascota |
| `/mascotas/[id]` | `mascotas/[id]/page.tsx` | Ficha (foto, edad, nacimiento, peso, alertas), acciones (registrar vacuna, esquema, **carnet PDF** → `/api/pdf/carnet/{id}` en pestaña nueva, editar, eliminar con confirmación) e historial |
| `/mascotas/[id]/editar` | `mascotas/[id]/editar/page.tsx` | Formulario con foto actual, "quitar foto" y especie bloqueada si hay vacunas |
| `/mascotas/[id]/vacunas/nueva` | `.../vacunas/nueva/page.tsx` | Registro rápido; `?vacuna=<id>` preselecciona |
| `/mascotas/[id]/vacunas/[vacunaId]/editar` | `.../[vacunaId]/editar/page.tsx` | Edición (verifica que la vacuna sea de esa mascota, si no `notFound()`) |
| `/mascotas/[id]/esquema` | `.../esquema/page.tsx` | % de cumplimiento, Faltantes / Aplicadas / Opcionales / Pendientes por edad, ficha `<details>`, `<AvisoReferencial />` siempre |
| `/calendario` | `calendario/page.tsx` | Grilla mensual (`?mes=YYYY-MM`), dosis del mes y alertas (vencidas con atraso, próximas con días restantes) |
| `/` | `src/app/page.tsx` | Landing con 6 funciones, `<Show>` de Clerk dentro de `<Suspense>` |
| — | `mascotas/[id]/not-found.tsx` | Mascota inexistente o ajena (misma respuesta en ambos casos, HU-03) |
| — | `mascotas/loading.tsx`, `calendario/loading.tsx` | Esqueletos |
| — | `mascotas/error.tsx`, `calendario/error.tsx` | Error inesperado con botón "Reintentar" (`retry()` de Next 16.3+) |

## Componentes
| Componente | Tipo | Uso |
|---|---|---|
| `layout/EnlacesNav.tsx` | servidor/compartido | Enlaces (escritorio y móvil); `pathname=null` como fallback |
| `layout/NavActiva.tsx` | cliente | `usePathname` para resaltar la sección (`aria-current`); va en `<Suspense>` |
| `layout/BannerAlertas.tsx` | servidor async | `listarVacunasUsuario()` + `alertas()`; si falla no rompe el layout (`unstable_rethrow` + `console.error`) |
| `layout/ConfirmarEliminacion.tsx` | cliente | `<dialog>` nativo de confirmación; recibe una Server Action enlazada (`eliminarX.bind(null, id)`) |
| `layout/useFormularioAccion.ts` | hook cliente | `useActionState` que recuerda lo enviado (`valores`, `intento`, `traiaFoto`) |
| `layout/Esqueletos.tsx` | servidor | `EsqueletoPagina`, `EsqueletoTarjetas`, `EsqueletoFormulario` |
| `layout/ErrorCarga.tsx` | cliente | Contenido de los `error.tsx` |
| `mascotas/AvatarMascota.tsx` | servidor | Foto o emoji; `EMOJI_ESPECIE`, `NOMBRE_ESPECIE` |
| `mascotas/TarjetaMascota.tsx` | servidor | Tarjeta de la lista |
| `mascotas/FormMascota.tsx` | cliente | Crear/editar; vista previa de foto con `URL.createObjectURL` |
| `vacunas/FormVacuna.tsx` | cliente | Registrar/editar; select agrupado Esenciales/Opcionales, ficha + vista previa de próxima fecha |
| `vacunas/HistorialVacunas.tsx` | servidor | Tabla (≥ md) / tarjetas (móvil); "Reemplazada" en gris |
| `esquema/BarraCumplimiento.tsx` | servidor | `role="progressbar"` |
| `esquema/ItemEsquemaVista.tsx` | servidor | Vacuna + ficha informativa desplegable |
| `calendario/CalendarioMes.tsx` | servidor | Grilla lunes–domingo; puntos en móvil, chips enlazados en escritorio; leyenda |
| `calendario/ListaDosis.tsx` | servidor | Lista de dosis con estado y días |

### Agregado al kit `src/components/ui/index.tsx` (sin romper nada)
`clasesInput(conError)`, `Campo` (label + ayuda + error), `idsDescripcion`, `BadgeReemplazada`, `Esqueleto`.

## Funciones puras (`src/lib/ui/`, 43 pruebas)
| Archivo | Funciones |
|---|---|
| `edad.ts` | `edadLegible(nac, hoy)` ("10 semanas" < 16 sem., "5 meses", "2 años 3 meses"), `mesesCompletos` |
| `calendario.ts` | `parsearMes`, `desplazarMes`, `claveMes`, `tituloMes`, `construirGrillaMes`, `estaEnMes`, `agruparPorFecha`, `fechaLarga` |
| `vacunas.ts` | `prepararHistorial` (nº de dosis + última con estado), `textoDias`, `describirIntervalos`, `motivoLegible`, `vistaPreviaProximaFecha`, `edadMinimaLegible` |
| `formulario.ts` | `valoresFormulario`, `traeArchivo`, `valorInicial` |

## Decisiones de UX
- **IE-1 (< 1 min):** el formulario de vacuna solo exige vacuna y fecha (hoy por defecto, `max=hoy`, `min=nacimiento`).
  Los opcionales están en un `<details>` "Datos opcionales" (se abre solo si ya tienen datos o errores). Desde el
  esquema, "Registrar" llega con la vacuna preseleccionada: un clic en "Registrar vacuna" y listo.
- **Próxima fecha:** no hay campo para escribirla (HU-08 esc. 4). Se muestra una estimación informativa
  ("Será la dosis 2. Próxima fecha estimada: …, la calcula la app al guardar"); el servidor guarda la real.
- **Conservar lo escrito tras un error:** `useFormularioAccion` guarda los valores enviados y el formulario se
  remonta con `key={intento}` usando `defaultValue` (o estado inicial) desde lo enviado. Los archivos no se pueden
  conservar: si había foto se pide volver a elegirla.
- **Estados:** solo la última aplicación de cada vacuna muestra `EstadoBadge` (+ "Faltan n días"/"n días de atraso");
  las anteriores muestran "Reemplazada" y su fila va en gris (HU-12 esc. 4).
- **Móvil primero:** barra inferior fija con íconos; historial en tarjetas; calendario con puntos de color y la lista
  "Dosis de <mes>" debajo con el detalle.
- **Accesibilidad:** labels en todos los campos, `aria-invalid` + `aria-describedby` hacia el error, foco visible,
  `aria-current` en la navegación, `<dialog>` modal (Esc cierra), textos `sr-only` en enlaces repetidos
  ("Editar <vacuna> del <fecha>"), `role="progressbar"`, tabla con `caption` y `scope`.
- **Fotos:** `<img>` (no `next/image`) porque la URL firmada de Supabase es temporal y externa (evita configurar
  `remotePatterns`).

## Historias de usuario cubiertas
| HU | Cómo |
|---|---|
| HU-03 | Sin sesión, `proxy.ts` redirige; mascota/vacuna ajena → `notFound()` con la misma página que una inexistente |
| HU-04 | `/mascotas/nueva`: errores por campo (nombre, fecha futura, peso, foto) junto al input |
| HU-05 | `/mascotas`: foto o ícono, nombre, especie, edad; estado vacío con botón |
| HU-06 | `/mascotas/[id]/editar`: peso, foto (cambiar o quitar); el esquema se recalcula al cambiar la fecha de nacimiento |
| HU-07 | "Eliminar mascota" pide confirmación avisando que se borran sus vacunas y foto |
| HU-08 | Formulario corto, catálogo filtrado por especie, opcionales al final, sin campo de próxima fecha |
| HU-09 | Historial de la más reciente a la más antigua con vacuna, fecha, nº de dosis, veterinario, lote, costo, próxima y estado |
| HU-10 | Editar/eliminar cada dosis (confirmación explica que la serie se renumera y recalcula) |
| HU-12 | `EstadoBadge` verde/amarillo/rojo con días restantes o de atraso |
| HU-13 | Esquema por categorías, obligatorias primero, motivo legible ("Serie incompleta (1 de 3 dosis)"), pendientes por edad desde la semana N, ficha informativa + aviso referencial |
| HU-14 | Barra de % de cumplimiento (solo esenciales aplicables) |
| HU-15 | Banner global (vencidas en rojo antes que próximas; "Todo al día" en verde) + sección Alertas del calendario |
| HU-16 | Calendario mensual coloreado por estado con navegación anterior / hoy / siguiente |
| HU-23 | Botón "Descargar carnet PDF" en la ficha (1 clic) → `/api/pdf/carnet/{id}` (ruta de A4) |

## Verificación
- `npm run typecheck` ✔ · `npm run lint` ✔ (0 problemas) · `npm test` ✔ (228 pruebas en total; 43 de `src/lib/ui`).
- `npm run build` sin llaves: falla en todas las rutas solo por "Clerk keys are missing".
- `npm run build` con llaves de Clerk **ficticias** (`next build --debug-prerender`): todas las rutas de A3
  (`/`, `/mascotas/**`, `/calendario`) y `/dashboard` prerenderizan sin errores de Suspense / Cache Components.
  Solo fallan `/sign-in/[[...sign-in]]` y `/sign-up/[[...sign-up]]` (no son de A3): `<SignIn>`/`<SignUp>` usan
  `usePathname()` fuera de `<Suspense>`.
- No se pudo probar con datos reales (sin llaves de Supabase).

## Pendientes / propuestas
1. **Sign-in/Sign-up (orquestador):** envolver `<SignIn />` y `<SignUp />` en `<Suspense>` (o `export const instant = false`); hoy rompen el build con Cache Components.
2. La landing incluía `<Show>` fuera de Suspense (rompía `/`); ya está corregido en `src/app/page.tsx`.
3. Ruta `/api/pdf/carnet/[id]` la entrega A4; el enlace ya está en la ficha.
4. Opcional (servicios, A1): `obtenerMascotaConFoto(id)` para evitar dos viajes en la ficha; y que
   `listarVacunasUsuario` pudiera filtrar por rango de `proxima_fecha` para el calendario si crecen los datos.
5. Prueba manual pendiente con `.env.local`: subir/quitar foto, eliminar mascota/dosis y ver que el banner se actualiza tras registrar una dosis.
