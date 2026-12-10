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

---

## Fase 5 · Reporte "una tarjeta por mascota"

### Pedido
"El reporte lo quiero diferente, más fácil de ver y entender, no tanto cuadrado." Formato elegido: **una
tarjeta por mascota**. Además, en el celular la pestaña Cumplimiento desbordaba la página (barra de 7
pestañas `min-w-max` de 644 px + tablas `min-w-[34rem]` → página de 562 px en un viewport de 390 px).

### Qué hice
1. **`/reportes` rediseñado** (sin pestañas ni tablas, mobile-first):
   - **Resumen en lenguaje natural** ("Tienes 3 mascotas. 1 vacuna vencida y 1 que toca en los próximos
     15 días.") + 4 indicadores: Vencidas, Sin aplicar, En 15 días, Gasto (del período).
   - **Filtros mínimos como chips-enlace** (GET, funcionan sin JS): "Ver mascota" (Todas / cada una; solo si
     hay más de una) y "Historial y gastos de" (Todo / Últimos 12 meses / Este año / Año pasado).
   - **Una tarjeta por mascota**: `AvatarMascota` (foto firmada o avatar) + nombre (enlace a la ficha),
     especie y edad, botón **Carnet PDF**; **Protección** (medidor + "Le falta 1 vacuna esencial" +
     "1 de 2 vacunas esenciales al día"); **Qué hacer ahora** (vencidas y esenciales sin aplicar, con motivo
     en palabras simples, "Protege contra: …" y botón **Registrar** →
     `/mascotas/{id}/vacunas/nueva?vacuna={vacunaId}`); "Cuando tenga la edad: …"; **Próximas dosis**
     ("En 10 días" + fecha + "Dosis 2 de 3"/"Refuerzo"); **Gasto** (total del período, desglose por año si
     hay varios, vacunas sin costo); **Historial** colapsable (`<details>`, lista fecha · vacuna ·
     veterinaria · costo).
   - **Todas tus mascotas** (o "Gastos y veterinarias de X" si se filtra): gasto por mes (gráfico de barras
     de 200 px **solo si hay gasto en 2 o más meses**; si no, una frase) y "Dónde se vacunaron" (lista
     simple por veterinaria con sus mascotas).
   - Botón **Descargar PDF** en el encabezado, con los mismos filtros. Aviso referencial con `Icono info`
     (sin el emoji de `AvisoReferencial`).
2. **PDF del reporte** (`/api/pdf/reporte?mascota=&periodo=`): resumen + indicadores, una sección por
   mascota (cabecera con protección, "Qué hacer ahora", "Próximas dosis", "Historial", gasto) y "Todas tus
   mascotas" (gasto por mes, dónde se vacunaron). Archivo `reporte-vacunas-<fecha>.pdf` o
   `reporte-<mascota>-<fecha>.pdf`. Tablas de ≤ 12 filas no se parten entre páginas (antes quedaba un
   encabezado huérfano al pie). El carnet PDF queda igual (sin emojis; verificado).
3. **Dashboard**: quitado el emoji del saludo; `min-w-0` en las tarjetas con gráficos (evita que Recharts
   ensanche la columna del grid) y KPI con `text-xl sm:text-2xl` + `break-words` para que "B/. 1234.50"
   quepa en 2 columnas a 360 px.
4. **Limpieza**: eliminé `VistaInforme`, `PestanasInforme`, `FormularioFiltros`, `tabla.tsx` y los 7
   constructores de informes (`construirInforme`, `informeVacio`, `filtrosDeInforme`, `describirFiltros`,
   `seccionesDeInforme`, `documentoDeInforme`, tipos `Informe*`/`TipoInforme`/`MetaInforme`) con sus
   pruebas. La URL vieja (`?tab=…`) no falla: `tab` se ignora.

### Cálculos (`src/lib/reportes/resumen.ts`, puro y probado)
`construirReporteMascotas(datos, hoy, { mascotaId?, periodo? })` reutiliza el dominio (no duplica cálculos):
- **Protección** = `evaluarEsquema().porcentajeCumplimiento` vía `cumplimientoDe`. Nivel: completa (sin
  faltantes), parcial (≥ 50 %), baja (< 50 %), `sin_esquema` (ninguna esencial aplica aún → solo frase, sin
  "100 %" engañoso).
- **Qué hacer ahora** (`pendientesDe`): ítems del esquema cuya última dosis está **vencida** (obligatoria u
  opcional; esta última con la nota "Es opcional: pregunta a tu veterinario") + obligatorias **sin aplicar**.
  Una serie incompleta cuya siguiente dosis **aún no vence** no es urgente: aparece en Próximas como
  "Dosis n de m" (pero sí cuenta como faltante en la protección). Orden: vencidas (más atrasadas primero),
  obligatorias antes, luego sin aplicar.
- **Próximas**: `conEstado(ultimasAplicaciones(...))` con días ≥ 0, ordenadas por fecha.
- **Período** (`rangoDePeriodo`) solo afecta historial, gasto, gasto por mes y veterinarias; protección,
  pendientes y próximas son siempre el estado actual (la UI lo indica con "Historial y gastos de").
- Gráfico mensual: hasta 12 meses seguidos (con ceros, `gastoUltimosMeses`) que terminan al final del período.
- Una mascota inexistente en `?mascota=` se ignora (se muestran todas, con aviso).

### Decisiones de diseño (skills aplicados)
- **dataviz · "¿es siquiera un gráfico?"**: los totales son *stat tiles* (etiqueta, número grande sin
  `tabular-nums`, sin cajas pesadas), la protección es un **meter** (un ratio contra un límite: relleno con
  severidad y pista de un tono más claro de la **misma gama**), y el gasto por mes es el único gráfico (es
  una tendencia en el tiempo); con un solo mes se usa una frase en lugar de "un gráfico de una barra". Se
  eliminaron la dona y las barras de cumplimiento del reporte (antipatrón de donut / un número por barra).
- **dataviz · texto con tinta neutra y estado nunca solo por color**: números y etiquetas en slate; el color
  va en el ícono o el medidor y siempre lo acompaña una palabra (EstadoBadge "Vencida"/"Próxima", "Sin
  aplicar", frase de protección). Colores de estado reservados (rojo/ámbar/emerald), coherentes con
  `ESTILO_ESTADO`. El gráfico mantiene tooltip, título y `aria-label` con todos los valores; `role="meter"`
  con `aria-valuetext` en la protección.
- **ux-copy (claro, conciso, útil, humano)**: frases en segunda persona y palabras simples ("Le toca el
  refuerzo desde el 10/01/2026 (hace 156 días)", "Aún no tiene esta vacuna", "Nada pendiente por ahora");
  CTA con verbo ("Registrar", "Descargar PDF", "Ver historial (6 vacunas)"); estados vacíos con qué es +
  por qué + cómo empezar ("Aún no hay nada que mostrar. Registra a tu mascota y sus vacunas…"); mismos
  términos en web y PDF ("vacuna esencial", "Qué hacer ahora", "Próximas dosis").
- **Cero overflow a 360–390 px**: sin `min-w-*` mayores al ancho ni `-mx-*`; chips con `flex-wrap`;
  cabecera de la tarjeta con `flex-wrap` (el botón Carnet baja de línea si no cabe); `min-w-0` +
  `break-words` en textos largos; Recharts dentro de `ResponsiveContainer` y `min-w-0`.
- En Próximas solo se muestra el badge cuando es "Próxima" (≤ 15 días): las "Al día" no necesitan atención
  y así hay menos ruido.

### Archivos
| Archivo | Cambio |
|---|---|
| `src/lib/reportes/resumen.ts` (+test) | **Nuevo**: `construirReporteMascotas`, `resumenDeMascota`, `pendientesDe`, `proteccionDe`, `fraseResumen` |
| `src/lib/reportes/parametros.ts` (+test) | Reescrito: `PERIODOS`, `parsearParametrosReporte` (mascota, periodo), `construirQuery`, `rangoDePeriodo`, `etiquetaPeriodo` |
| `src/lib/reportes/informes.ts` (+test) | Reducido a piezas compartidas: `filasHistorial`, `cumplimientoDe/PorMascota`, `veterinariasDe`, `mascotasOrdenadas` |
| `src/lib/reportes/tablas.ts` (+test) | `documentoReporte`, `seccionesMascota`, `textoGasto` (carnet sin cambios) |
| `src/lib/reportes/formato.ts` (+test) | + `cantidad`, `haceDias`, `unirConY`, `describirReporte`; − `describirFiltros` |
| `src/lib/reportes/tipos.ts` | Tipos del reporte por mascota y `DocumentoReporte`; fuera los `Informe*` |
| `src/components/reportes/{ResumenGeneral,FiltrosReporte,TarjetaReporteMascota,SeccionGeneral}.tsx` | **Nuevos** |
| `src/components/reportes/graficos.tsx` | Prop `alto` opcional |
| `src/components/reportes/{VistaInforme,PestanasInforme,FormularioFiltros,tabla}.tsx` | **Eliminados** |
| `src/components/pdf/documentos.tsx` (+test) | `ReportePdf` por mascota; tablas cortas sin corte de página |
| `src/app/(app)/reportes/page.tsx` | Página nueva (Suspense; fotos con `urlsFotosFirmadas`) |
| `src/app/api/pdf/reporte/route.ts` | Parámetros `mascota`, `periodo` |
| `src/app/(app)/dashboard/page.tsx`, `src/components/dashboard/TarjetasKpi.tsx` | Sin emoji; anti-overflow |

### Verificación
`npm run typecheck` ✔ · `npm run lint` ✔ · `npm test` ✔ (25 archivos, 279 pruebas + 1 omitida del proyecto).
Cobertura de `src/lib/reportes`: 100 % sentencias/funciones/líneas, 97.7 % ramas. Generé el PDF del reporte y
del carnet con los datos ficticios (test temporal, ya borrado) y los revisé: tildes, ñ, B/., fechas, sin
encabezados huérfanos. La prueba de humo permanente cubre reporte (todas / una mascota / sin vacunas) y carnet.

### Pendientes / avisos
- **Orquestador / A3**: `AvisoReferencial` de `src/components/ui` todavía muestra el emoji "ℹ️" (no lo toqué;
  en /reportes uso un aviso propio con `Icono info`).
- Verificación visual en móvil/escritorio con datos reales (la hará el orquestador).
