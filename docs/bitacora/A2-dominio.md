# A2 · Dominio + pruebas

## Qué hice
Implementé con **TDD en Vitest** todas las funciones de `src/lib/dominio/` cuyas firmas y JSDoc había fijado
el orquestador (fechas, estados, esquema y reportes). Para cada archivo escribí primero las pruebas a partir
del JSDoc (fase roja confirmada: 46/46 pruebas de `fechas` fallaban con "No implementado"), luego la
implementación mínima y por último revisé cobertura. No se cambió ninguna firma ni tipo de `src/types/`.

## Archivos
| Archivo | Tipo |
|---|---|
| `src/lib/dominio/fechas.ts` | implementado |
| `src/lib/dominio/estados.ts` | implementado |
| `src/lib/dominio/esquema.ts` | implementado |
| `src/lib/dominio/reportes.ts` | implementado |
| `src/lib/dominio/__fixtures__.ts` | nuevo – fábricas de datos de prueba |
| `src/lib/dominio/fechas.test.ts` | nuevo – 46 pruebas |
| `src/lib/dominio/estados.test.ts` | nuevo – 14 pruebas |
| `src/lib/dominio/esquema.test.ts` | nuevo – 15 pruebas |
| `src/lib/dominio/reportes.test.ts` | nuevo – 17 pruebas |

## Funciones
| Función | Archivo | Qué hace |
|---|---|---|
| `hoyISO(ahora?)` | fechas | Fecha de hoy en America/Panama ("YYYY-MM-DD") vía `Intl.DateTimeFormat("en-CA")`. |
| `esFechaISO(valor)` | fechas | Valida formato estricto y fecha real (bisiestos, días por mes). |
| `sumarMeses(fecha, n)` | fechas | Suma meses; si el día no existe usa el último del mes. Acepta negativos. |
| `sumarSemanas(fecha, n)` | fechas | Suma `7·n` días en UTC. |
| `diferenciaEnDias(desde, hasta)` | fechas | Días enteros `hasta - desde`. |
| `edadEnSemanas(nac, hoy)` | fechas | Semanas completas; 0 si nace después de `hoy`. |
| `calcularProximaFecha(fecha, n, regla)` | fechas | Dosis de la serie inicial → +semanas; última de la serie y refuerzos → +meses. |
| `compararPorFechaEId(a, b)` **(extra)** | fechas | Orden canónico de una serie: fecha asc, empate por id asc. |
| `recalcularSerie(aps, regla)` | fechas | Ordena, numera 1..n y recalcula `proxima_fecha` de cada dosis. No muta la entrada. |
| `calcularEstado(proxima, hoy)` | estados | `vencida` (<0 días), `proxima` (0–15 inclusive), `al_dia` (>15). |
| `ultimasAplicaciones(aps)` | estados | Una por (mascota, vacuna): la de mayor fecha; empate → mayor id. Conserva el orden de entrada. |
| `conEstado(aps, hoy)` | estados | Agrega `estado` y `diasRestantes` a cada aplicación. |
| `ordenarPorProximaFecha(lista)` **(extra)** | estados | Copia ordenada por `proxima_fecha` asc (estable). |
| `alertas(aps, hoy)` | estados | Últimas aplicaciones `proxima`/`vencida`, por `proxima_fecha` asc. |
| `evaluarEsquema({...})` | esquema | Clasifica cada vacuna de la especie (aplicada / faltante+motivo / opcional / pendiente_por_edad) y calcula % de cumplimiento. |
| `filtrarAplicaciones(aps, filtros)` | reportes | Filtros combinables; rango de `fecha_aplicacion` inclusivo; filtro vacío no filtra. |
| `proximasEnDias(aps, hoy, 30/60/90)` | reportes | Últimas con `proxima_fecha` en `[hoy, hoy+dias]`, asc. |
| `vencidas(aps, hoy)` | reportes | Últimas vencidas, más atrasadas primero. |
| `gastoPorMascota` / `gastoPorMes` / `gastoPorAnio` | reportes | Suman `costo` (ignoran null) por mascota (desc), mes "ene 2026" o año (cronológico). |
| `vacunasPorVeterinaria(aps)` | reportes | Cuenta aplicaciones por veterinario; null/vacío → "Sin especificar". Desc. |
| `resumenDashboard(n, aps, hoy)` | reportes | Totales; estados solo sobre últimas aplicaciones; gasto sobre todo el historial. |
| `MESES_CORTOS`, `SIN_VETERINARIO` **(extra)** | reportes | Constantes de etiquetas. |

## Decisiones
- **Zona horaria:** toda la aritmética se hace con `Date.UTC` sobre las partes de la fecha, así el resultado
  no depende de la zona del servidor. Solo `hoyISO` mira el reloj y lo convierte a America/Panama (UTC-5 fijo).
- **Fin de mes:** `sumarMeses` calcula el mes destino como índice absoluto (`año·12 + mes + n`) y recorta el día
  con `min(día, díasDelMes)`. Así 31-ene+1 → 28/29-feb y 29-feb-2024+12 → 28-feb-2025.
- **Desempates:** la "última" aplicación es la de mayor `fecha_aplicacion`; si empatan, la de **mayor id**.
  Es coherente con `recalcularSerie` (empate por id asc → la de id mayor es la dosis n). Ambos usan
  `compararPorFechaEId`.
- **Serie sin intervalo inicial:** `calcularProximaFecha` lanza `Error` si hay serie (>1 dosis) sin
  `intervalo_inicial_semanas`; la BD lo impide con un CHECK, así que solo saltaría con datos corruptos.
- **Esquema:** solo considera aplicaciones de la propia mascota y vacunas de su especie. Una mascota menor a la
  edad mínima pero que ya tiene dosis se evalúa normalmente. Una opcional vencida o incompleta queda "opcional".
  Orden con `localeCompare(…, "es")`.
- **Dinero:** totales redondeados a centavos para evitar `0.1 + 0.2 = 0.30000000000000004`. Costo 0 sí cuenta;
  un grupo con todos los costos null no aparece.
- **Meses:** abreviaturas fijas (`ene … dic`) en vez de `Intl`, porque `Intl` en español devuelve "sept" según
  el entorno.
- **Reportes de gasto y veterinarias** usan todo el historial (cada aplicación es un gasto real); los
  **estados** (alertas, próximas, vencidas, resumen) solo la última aplicación por (mascota, vacuna).

## Resultados
- **92 pruebas** de dominio, todas pasan (`npm test`: 126 en total con las de otros agentes).
- **Cobertura de `src/lib/dominio`:** 99,31 % sentencias · 96,59 % ramas · 100 % funciones · 100 % líneas.
- `npm run lint`: 0 errores (2 warnings en `coverage/lcov-report/*.js`, archivos generados).
- `npm run typecheck`: sin errores.

## Estrategia de IA (TDD)
1. Leer el contrato (tipos, SQL, JSDoc) y listar casos borde antes de escribir código.
2. Escribir las pruebas de cada archivo a partir del JSDoc con fábricas (`__fixtures__.ts`) y `hoy` fijo
   (nunca el reloj real; `hoyISO` recibe un `Date` fijo).
3. Ejecutar en rojo, implementar lo mínimo, ejecutar en verde y medir cobertura.
4. Prompt base usado: *"Eres A2 · Dominio + pruebas… implementa con TDD en Vitest las funciones de
   src/lib/dominio respetando exactamente firmas y JSDoc; casos borde: fin de mes, bisiesto, límite de 15 días,
   series desordenadas y con empate, última aplicación por (mascota, vacuna)…"*.

## Propuestas
- Agregar `coverage/` a los `ignores` de `eslint.config.mjs` (quita los 2 warnings).
- (Opcional) Documentar en `ReglaRefuerzo` que `intervalo_inicial_semanas` es obligatorio si `dosis_iniciales > 1`.
