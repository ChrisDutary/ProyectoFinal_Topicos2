# Bitácora · A4 Reportes

## Qué hice
1. **Capa de construcción de reportes** pura y probada (`src/lib/reportes/`): a partir de los datos crudos
   del usuario (`cargarDatosReportes()`), filtros validados y `hoy`, arma cada informe, el dashboard, el
   carnet y la versión tabular para el PDF. Reutiliza el dominio de A2 (`evaluarEsquema`, `conEstado`,
   `ultimasAplicaciones`, `proximasEnDias`, `vencidas`, `gastoPor*`, `vacunasPorVeterinaria`,
   `resumenDashboard`, `sumarMeses`) y la validación de A1 (`parsearFiltrosReporte`).
2. **Dashboard** (`/dashboard`): saludo, 6 KPI, dona por estado, próximas 30 días con enlace a la mascota,
   gasto por mes (12 meses) y cumplimiento por mascota. Estado vacío con CTA a `/mascotas/nueva`.
3. **Reportes** (`/reportes`): 7 pestañas por `?tab=`, filtros por GET, tablas responsive, gráficos y botón
   **Descargar PDF** del informe actual con los mismos filtros (**1 clic** desde la pestaña).
4. **PDF** con `@react-pdf/renderer` en Route Handlers: informe (`/api/pdf/reporte`) y **carnet digital**
   (`/api/pdf/carnet/[mascotaId]`).

## Archivos
| Archivo | Rol |
|---|---|
| `src/lib/reportes/tipos.ts` | Tipos: `DatosInforme`, `TipoInforme`, `ParametrosReporte`, `Informe*`, `DatosDashboard`, `DatosCarnet`, `SeccionTabla`, `ETIQUETA_ESPECIE` |
| `src/lib/reportes/parametros.ts` (+test) | `INFORMES` (metadatos y filtros que aplican), `parsearParametrosReporte`, `construirQuery` |
| `src/lib/reportes/informes.ts` (+test) | Constructores de los 7 informes, `construirInforme`, `informeVacio`, `filtrosDeInforme`, `filasHistorial`, `cumplimientoPorMascota` |
| `src/lib/reportes/dashboard.ts` (+test) | `construirDashboard`, `gastoUltimosMeses` |
| `src/lib/reportes/carnet.ts` (+test) | `construirCarnet` |
| `src/lib/reportes/formato.ts` (+test) | Textos (`textoEstado`, `textoMotivo`, `textoDias`, `textoEdad`), `describirFiltros`, `nombreArchivoPdf`, `encabezadosPdf` |
| `src/lib/reportes/tablas.ts` (+test) | Informe/carnet → tablas de texto formateado para el PDF |
| `src/lib/reportes/__fixtures__.ts` | Datos de ejemplo con valores esperados calculados a mano |
| `src/components/reportes/graficos.tsx` | `"use client"`: `GraficoBarras` (vertical/horizontal), `GraficoDonaEstados` |
| `src/components/reportes/tabla.tsx` | `Tabla` / `Celda` responsive (scroll horizontal en móvil, `<caption>` accesible) |
| `src/components/reportes/PestanasInforme.tsx` | Pestañas como enlaces con `aria-current` |
| `src/components/reportes/FormularioFiltros.tsx` | Formulario GET (funciona sin JS) |
| `src/components/reportes/VistaInforme.tsx` | Presentación de cada informe |
| `src/components/dashboard/TarjetasKpi.tsx`, `ListaProximas.tsx` | KPI y lista de próximas |
| `src/components/pdf/documentos.tsx` (+test de humo) | `ReportePdf`, `CarnetPdf`, `generarPdfReporte`, `generarPdfCarnet` |
| `src/app/(app)/dashboard/page.tsx` | Dashboard (reemplaza el placeholder) |
| `src/app/(app)/reportes/page.tsx` | Reportes |
| `src/app/api/pdf/_respuesta.ts` | Helpers de respuesta (PDF, error, usuario actual) |
| `src/app/api/pdf/reporte/route.ts` | PDF del informe |
| `src/app/api/pdf/carnet/[mascotaId]/route.ts` | PDF del carnet |

No modifiqué `next.config.ts` ni `src/components/ui/index.tsx`.

## Informes y cómo se calculan
Los filtros llegan por la URL y se validan con `parsearFiltrosReporte` (A1). Cada informe declara qué
filtros le aplican (`INFORMES[].filtros`); el formulario solo muestra esos campos y `filtrosDeInforme`
descarta el resto.

| # | Informe (`tab`) | Filtros | Cálculo |
|---|---|---|---|
| 1 | Historial (`historial`) | mascota, vacuna, fechas | `filtrarAplicaciones` + `conEstado`. Solo la **última** dosis de cada (mascota, vacuna) —calculada sobre **todo** el historial, no sobre el subconjunto filtrado— tiene estado; las anteriores salen como "Reemplazada". Agrupado por mascota (alfabético), fecha desc. |
| 2 | Faltantes (`faltantes`) | mascota, vacuna | `evaluarEsquema` por mascota → items `faltante` (con motivo: sin aplicar / serie incompleta n de m / refuerzo vencido) y `pendiente_por_edad`. |
| 3 | Próximas (`proximas`) | mascota, vacuna, días 30/60/90 | `proximasEnDias` sobre las aplicaciones filtradas por mascota/vacuna. |
| 4 | Vencidas (`vencidas`) | mascota, vacuna, fechas | Se eligen las últimas dosis (`ultimasAplicaciones`) y **después** se aplica el rango de fechas sobre la fecha de aplicación de esa última dosis; luego `vencidas`. `diasAtraso = -diasRestantes`. |
| 5 | Cumplimiento (`cumplimiento`) | mascota | `porcentajeCumplimiento` de `evaluarEsquema`; además cumplidas / aplicables / faltantes y promedio simple. |
| 6 | Gastos (`gastos`) | mascota, vacuna, fechas | `gastoPorMascota`, `gastoPorMes`, `gastoPorAnio` sobre el historial filtrado; total y conteo de aplicaciones sin costo (se ignoran). |
| 7 | Veterinarias (`veterinarias`) | mascota, vacuna, fechas | `vacunasPorVeterinaria` + lista de mascotas atendidas en cada clínica (misma normalización: vacío → "Sin especificar"). |

**Dashboard:** `resumenDashboard` (KPI), dona con al día / próximas / vencidas (colores `COLOR_ESTADO`),
`gastoUltimosMeses` (12 meses terminando en el mes actual, con 0 en meses sin gasto), cumplimiento por
mascota y `proximasEnDias(…, 30)`.

**Carnet:** datos de la mascota, edad, historial completo (con estado/reemplazada), próximas dosis (última
de cada vacuna con su estado), % de cumplimiento, faltantes y pendientes por edad, gasto total, aviso
"Información referencial. Consulte a su médico veterinario." y fecha de emisión.

## Rutas
| Ruta | Descripción |
|---|---|
| `/dashboard` | Resumen general. |
| `/reportes?tab=&mascota=&vacuna=&desde=&hasta=&dias=` | `tab` ∈ historial, faltantes, proximas, vencidas, cumplimiento, gastos, veterinarias. Valores inválidos se descartan con aviso. |
| `GET /api/pdf/reporte?…` | Mismos parámetros que `/reportes`. Archivo `reporte-<tab>-<fecha>.pdf`. |
| `GET /api/pdf/carnet/<mascotaId>` | Archivo `carnet-<nombre>-<fecha>.pdf` (sin tildes ni ñ: `Ñoño` → `nono`). **404** si la mascota no existe o es de otro usuario; **401** sin sesión. |

Ambas rutas devuelven `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="…"`
y `Cache-Control: private, no-store`.

## Decisiones
- **PDF en el servidor con @react-pdf/renderer** (Route Handler, runtime Node por defecto): los datos nunca
  salen hacia el navegador para armar el PDF, se reutiliza la misma capa pura que la página, el cliente no
  descarga la librería (~MBs) y el enlace funciona sin JavaScript. Con Cache Components **no** se exporta
  `runtime` (no está soportado); Node es el runtime por defecto. `@react-pdf/renderer` ya está en la lista
  interna `serverExternalPackages` de Next 16, así que **no hizo falta tocar `next.config.ts`**.
- **Fuente:** Helvetica estándar del PDF (WinAnsi) cubre tildes, ñ, ¿ ¡ ü y "—"; probado. No se usan emojis
  en el PDF. Se desactivó el corte con guiones (`Font.registerHyphenationCallback`).
- **Capa tabular (`tablas.ts`):** el PDF solo dibuja `SeccionTabla` con texto ya formateado; así todo el
  contenido del PDF queda cubierto por pruebas unitarias sin renderizar.
- **Estados correctos con filtros de fecha:** filtrar por fecha antes de elegir la "última dosis" haría que una
  dosis vieja pareciera vigente. Por eso el historial calcula "última" sobre todo el historial y vencidas
  aplica el rango después de `ultimasAplicaciones`.
- **Próximas y faltantes ignoran el rango de fechas** (su ventana la definen `dias` y el esquema);
  cumplimiento solo filtra por mascota (el % es sobre el esquema completo).
- **Carnet:** usa `obtenerMascota` (filtra por `user_id`; id no-UUID → null) + `listarVacunasDeMascota` +
  `listarCatalogo(especie)`, en vez de cargar todos los datos del usuario.
- **Cache Components:** páginas = cascarón + `<Suspense>` con esqueleto; `currentUser()`, `searchParams`
  y servicios se usan dentro del componente async. `hoyISO()` se llama **después** de los datos dinámicos
  (regla `next-prerender-current-time`).
- **Gráficos:** componentes cliente que reciben datos ya calculados; formato como string
  (`"moneda" | "numero" | "porcentaje"`) porque no se pueden pasar funciones de server a client. Cada gráfico
  tiene título (`<figure>/<figcaption>`), ejes legibles, tooltip con `B/.` y `aria-label` con los valores.
  Paleta emerald/slate y `COLOR_ESTADO` en la dona.
- **Pestañas y filtros por URL** (enlaces + formulario GET): accesibles, compartibles, funcionan sin JS, y el
  botón PDF reutiliza el mismo query (`construirQuery`).
- `formato.ts` importa `formatoFecha`/`formatoMoneda`/`ESTILO_ESTADO` del kit de UI para que la página y el
  PDF muestren exactamente lo mismo.

## Verificación
- `npm run typecheck` ✔ · `npm run lint` ✔ (0 problemas) · `npm test` ✔ (20 archivos, 228 pruebas en total
  del proyecto al cierre; 7 archivos son de A4).
- `npm run build`: sin llaves falla solo por "Clerk keys are missing". Con llaves de Clerk **ficticias** en el
  entorno (sin escribir archivos) y `--debug-prerender`, `/dashboard`, `/reportes` y las rutas `/api/pdf/*`
  compilan y prerenderizan sin errores de Suspense/Cache Components; solo fallan `/sign-in` y `/sign-up`
  (`usePathname()` de Clerk fuera de `<Suspense>`, archivos fuera de mi alcance).
- Cobertura de `src/lib/reportes`: 100 % sentencias, 100 % funciones, 100 % líneas, ~97 % ramas.
- PDF: generé carnets (con y sin vacunas) e informes con datos ficticios mediante un test temporal y revisé el
  resultado visualmente (tildes, ñ, ¿¡, B/. y fechas dd/mm/aaaa correctos). Quedó una prueba de humo
  permanente (`src/components/pdf/documentos.test.ts`) que verifica que cada informe y el carnet generan un
  PDF válido (`%PDF-`).

## Pendientes / propuestas
- Probar contra Supabase real cuando haya llaves (no se pudo).
- (Orquestador) `/sign-in` y `/sign-up`: envolver `<SignIn />` / `<SignUp />` en `<Suspense>` para que el
  build pase con Cache Components.
- Exportación a Excel/CSV (mencionada en el alcance) no está implementada; sería otro Route Handler reutilizando
  `tablas.ts`.
- Si el orquestador quiere los tipos `DatosInforme` en `src/types/dominio.ts`, `DatosReportes` del servicio
  podría pasar a ser un alias de ese tipo.
