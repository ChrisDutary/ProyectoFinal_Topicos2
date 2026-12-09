# Bitácora · A1 Backend

## Qué hice
Construí la capa de servidor completa de VacuPet:
1. **Validación** con zod 4 (`src/lib/validacion/`), en módulos puros con pruebas Vitest.
2. **Servicios** de acceso a datos (`src/servicios/`), todos `server-only` y siempre filtrando por `user_id`.
3. **Server Actions** (`src/acciones/`) listas para usar con `useActionState` de React 19.
4. Configuré `experimental.serverActions.bodySizeLimit = "3mb"` en `next.config.ts` (el límite por defecto es 1 MB; la foto puede pesar hasta 2 MB y el multipart agrega bytes extra).

## Archivos
| Archivo | Rol |
|---|---|
| `src/lib/validacion/comun.ts` (+ test) | utilidades: `erroresPorCampo`, `leerCampos`, `vacioANull`, `textoOpcional`, `aNumeroOpcional` (coma decimal), `fechaISO`, `restarAnios`, `esUuid` |
| `src/lib/validacion/mascotas.ts` (+ test) | `crearEsquemaMascota(hoy?)`, `DatosMascota`, `CAMPOS_MASCOTA`, `leerFormMascota`, `quiereQuitarFoto` |
| `src/lib/validacion/vacunas.ts` (+ test) | `crearEsquemaVacuna(hoy?)`, `DatosVacuna`, `CAMPOS_VACUNA`, `leerFormVacuna` |
| `src/lib/validacion/reportes.ts` (+ test) | `esquemaFiltrosReporte`, `parsearFiltrosReporte(searchParams)` |
| `src/lib/validacion/foto.ts` (+ test) | `validarFoto`, `detectarTipoImagen`, `TIPOS_FOTO`, `MAX_BYTES_FOTO`, `ACCEPT_FOTO`, `EXTENSION_POR_TIPO` |
| `src/servicios/errores.ts` | `ErrorNegocio` (mensaje mostrable + campo), `ErrorNoEncontrado`, `errorInterno` |
| `src/servicios/catalogo.ts` | catálogo |
| `src/servicios/mascotas.ts` | CRUD de mascotas + foto |
| `src/servicios/vacunas.ts` | CRUD de vacunas aplicadas + recálculo de serie |
| `src/servicios/fotos.ts` | Storage (bucket privado) y URLs firmadas |
| `src/servicios/reportes.ts` | `cargarDatosReportes()` |
| `src/acciones/tipos.ts` | `EstadoFormulario`, `ESTADO_INICIAL` |
| `src/acciones/utilidades.ts` | `estadoDesdeError`, `revalidarRutasApp` (server-only, no exporta acciones) |
| `src/acciones/mascotas.ts` | acciones de mascotas |
| `src/acciones/vacunas.ts` | acciones de vacunas |
| `next.config.ts` | `bodySizeLimit: "3mb"` |

## Decisiones
- **Fábricas de esquemas con `hoy` inyectable** (`crearEsquemaMascota(hoy = hoyISO())`): los tests no dependen del reloj ni del stub de dominio.
- **Comparación de fechas por string** (`"YYYY-MM-DD"` ordena lexicográficamente): la validación no depende de funciones del dominio salvo `hoyISO()`.
- **Errores:** los servicios lanzan `ErrorNegocio` (mensaje en español, seguro para el usuario, con `campo` opcional) o errores internos. Las acciones convierten los internos en un mensaje genérico y los registran con `console.error` (nunca llegan detalles de la BD al navegador).
- **ids inválidos** (no UUID) → se tratan como "no encontrado" sin consultar la BD (evita errores 22P02 de Postgres).
- **Recalcular serie:** al crear/editar se inserta con una `proxima_fecha` provisional (cumple el CHECK `proxima_fecha > fecha_aplicacion`) y luego `recalcularPar` usa `recalcularSerie` del dominio y actualiza solo las filas que cambiaron. En edición, si cambió la mascota o la vacuna, se recalculan ambas series.
- **Reglas extra al editar mascota:** no se permite cambiar la especie si ya tiene vacunas; la nueva fecha de nacimiento no puede ser posterior a la primera vacuna.
- **Fotos:** se verifica la firma real del archivo (magic bytes), no solo el MIME del navegador. Borrar fotos es "mejor esfuerzo" (se registra el error y no rompe la operación) y solo se aceptan rutas dentro de `${userId}/`. Si al crear la mascota falla la subida, se revierte el insert.
- **Revalidación:** `revalidatePath("/dashboard")`, `revalidatePath("/mascotas", "layout")` (cubre `/mascotas`, `/mascotas/[id]` y subpáginas como `/editar`), `/calendario` y `/reportes`.
- `redirect()` se llama **fuera** del `try/catch` (lanza una excepción de control de Next).
- **Sin transacciones:** Supabase JS no ofrece transacciones; las operaciones con varios pasos (insert + recálculo) no son atómicas. Para este proyecto es aceptable; la alternativa sería una función SQL (RPC) en una migración nueva.

---

## Referencia de API

### Tipo compartido (`@/acciones/tipos`)
```ts
type EstadoFormulario = { ok: boolean; mensaje?: string; errores?: Record<string, string[]> };
const ESTADO_INICIAL: EstadoFormulario = { ok: false };
```
`errores` usa como clave el `name` del input (`errores.nombre?.[0]`). `mensaje` es el texto general (p. ej. "Revisa los campos marcados.", "Tu sesión expiró...", o un error genérico).

### Server Actions de mascotas (`@/acciones/mascotas`)

| Acción | Uso en el cliente | Éxito |
|---|---|---|
| `crearMascota(prev, formData)` | `useActionState(crearMascota, ESTADO_INICIAL)` | redirige a `/mascotas/{id}` |
| `actualizarMascota(id, prev, formData)` | `useActionState(actualizarMascota.bind(null, id), ESTADO_INICIAL)` | redirige a `/mascotas/{id}` |
| `eliminarMascota(id)` | `useActionState(eliminarMascota.bind(null, id), ESTADO_INICIAL)` o `startTransition(() => eliminarMascota(id))` | redirige a `/mascotas` |

Campos del formulario (`name`):
| name | tipo | reglas |
|---|---|---|
| `nombre` | text | obligatorio, 1–60, se recorta |
| `especie` | select | `perro` \| `gato` |
| `raza` | text | opcional, ≤ 60 |
| `fecha_nacimiento` | date | obligatoria, no futura, no anterior a 30 años |
| `peso_kg` | text/number | opcional, > 0 y < 200; acepta `4,5` o `4.5` |
| `foto` | file | opcional; `accept={ACCEPT_FOTO}`; jpeg/png/webp ≤ 2 MB. **El `<form>` no necesita `encType`** con Server Actions. |
| `quitar_foto` | checkbox | solo edición; si viene `foto` nueva, esta tiene prioridad |

Errores de negocio posibles (en `errores`): `especie` (no se puede cambiar con vacunas registradas), `fecha_nacimiento` (posterior a la primera vacuna), `foto`.

### Server Actions de vacunas (`@/acciones/vacunas`)

| Acción | Uso | Éxito |
|---|---|---|
| `registrarVacuna(prev, formData)` | `useActionState(registrarVacuna, ESTADO_INICIAL)` | redirige a `/mascotas/{mascota_id}` |
| `actualizarVacuna(id, prev, formData)` | `useActionState(actualizarVacuna.bind(null, id), ESTADO_INICIAL)` | redirige a `/mascotas/{mascota_id}` |
| `eliminarVacuna(id)` | `.bind(null, id)` con `useActionState` o `startTransition` | redirige a `/mascotas/{mascota_id}` |

Campos (`name`):
| name | reglas |
|---|---|
| `mascota_id` | UUID de una mascota del usuario (select u `<input type="hidden">`) |
| `vacuna_id` | UUID del catálogo; debe ser de la misma especie que la mascota |
| `fecha_aplicacion` | obligatoria, no futura, ≥ fecha de nacimiento |
| `veterinario` | opcional, ≤ 100 |
| `lote` | opcional, ≤ 50 |
| `costo` | opcional, ≥ 0 (acepta coma decimal) |
| `observaciones` | opcional, ≤ 500 (textarea) |

`proxima_fecha` **no** se envía: la calcula el servidor y recalcula toda la serie.

Ejemplo mínimo (A3):
```tsx
"use client";
import { useActionState } from "react";
import { registrarVacuna } from "@/acciones/vacunas";
import { ESTADO_INICIAL } from "@/acciones/tipos";

export function FormVacuna({ mascotaId }: { mascotaId: string }) {
  const [estado, accion, pendiente] = useActionState(registrarVacuna, ESTADO_INICIAL);
  return (
    <form action={accion}>
      <input type="hidden" name="mascota_id" value={mascotaId} />
      {/* ... */}
      {estado.errores?.fecha_aplicacion?.[0]}
      <p aria-live="polite">{estado.mensaje}</p>
      <button disabled={pendiente}>Guardar</button>
    </form>
  );
}
```
Nota: al fallar la validación React reinicia el formulario no controlado; si se quiere conservar lo escrito, usar `defaultValue` con valores propios o inputs controlados.

### Servicios (solo Server Components / acciones; `import "server-only"`)
Todos obtienen el `userId` internamente con `requireUserId()`.

**`@/servicios/catalogo`**
- `listarCatalogo(especie?: Especie): Promise<CatalogoVacuna[]>` — obligatorias primero, luego por nombre.
- `obtenerVacunaCatalogo(id): Promise<CatalogoVacuna | null>`

**`@/servicios/mascotas`**
- `listarMascotas(): Promise<Mascota[]>` — por nombre.
- `obtenerMascota(id): Promise<Mascota | null>` — null si no existe / no es del usuario / id inválido (usar `notFound()` en la página).
- `crearMascota(datos: DatosMascota, foto?: File | null): Promise<Mascota>`
- `actualizarMascota(id, datos, { foto?, quitarFoto? }): Promise<Mascota>`
- `eliminarMascota(id): Promise<void>` — borra vacunas (cascada) y la foto.

**`@/servicios/vacunas`**
- `listarVacunasDeMascota(mascotaId): Promise<VacunaAplicadaDetalle[]>` — más recientes primero.
- `listarVacunasUsuario(): Promise<VacunaAplicadaDetalle[]>` — todas, más recientes primero.
- `obtenerVacunaAplicada(id): Promise<VacunaAplicadaDetalle | null>`
- `registrarVacunaAplicada(datos: DatosVacuna): Promise<VacunaAplicada>`
- `actualizarVacunaAplicada(id, datos): Promise<VacunaAplicada>`
- `eliminarVacunaAplicada(id): Promise<VacunaAplicada>` (devuelve la fila borrada)

**`@/servicios/fotos`**
- `subirFoto(mascotaId, archivo: File): Promise<string>` — ruta `${userId}/${mascotaId}-${Date.now()}.${ext}`.
- `borrarFoto(path | null): Promise<void>`
- `urlFotoFirmada(path | null): Promise<string | null>` — URL firmada 1 h.
- `urlsFotosFirmadas(paths[]): Promise<Record<string, string>>` — mapa `path → url` para listados (una sola llamada).

**`@/servicios/reportes`** (A4)
- `cargarDatosReportes(): Promise<{ mascotas: Mascota[]; aplicaciones: VacunaAplicadaDetalle[]; catalogo: CatalogoVacuna[] }>`
- Filtros desde la URL: `const { filtros, errores } = parsearFiltrosReporte(await searchParams)` (`@/lib/validacion/reportes`), luego `filtrarAplicaciones(aplicaciones, filtros)` del dominio. Campos inválidos se descartan; si `desde > hasta` se descarta `hasta`.

## Verificación
- `npm run typecheck` ✔ · `npm run lint` ✔ (0 problemas) · `npm test` ✔ (126 pruebas en total; 34 son de validación).
- No se pudo probar contra Supabase (sin llaves). Pendiente de prueba manual cuando haya `.env.local`.
