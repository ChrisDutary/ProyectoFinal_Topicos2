# API

VacuPet no expone una API REST pública para los datos. Las escrituras se hacen con **Server Actions** de Next.js y las
descargas con **rutas HTTP** (`src/app/api`). Todas, salvo `/api/salud`, exigen una sesión de Clerk.

## Reglas comunes
- **Autenticación:** `src/proxy.ts` protege todo menos `/`, `/sign-in`, `/sign-up` y `/api/salud`.
- **Autorización:** cada servicio llama a `requireUserId()` y filtra por `user_id`; un id de otro usuario se trata como
  "no existe" (no revela que existe).
- **Validación:** zod en el servidor (`src/lib/validacion/`); los ids se comprueban como UUID.
- **Respuesta de las Server Actions** (`src/acciones/tipos.ts`), pensada para `useActionState`:

```ts
type EstadoFormulario = {
  ok: boolean;
  mensaje?: string;                    // mensaje general en español
  errores?: Record<string, string[]>;  // errores por campo (clave = name del input)
};
```

  Si todo sale bien, la acción **redirige** y revalida las rutas de la app.

## Server Actions

| Acción | Archivo | Entrada | Éxito |
|---|---|---|---|
| `crearMascota(prev, formData)` | `src/acciones/mascotas.ts` | `nombre`, `especie`, `fecha_nacimiento` (obligatorios); `raza`, `peso_kg`, `avatar`, `sexo`, `esterilizado`, `color`, `microchip`, `alergias`, `notas`, `principal`, `foto` (opcionales) | Redirige a `/mascotas/{id}` |
| `actualizarMascota(id, prev, formData)` | `src/acciones/mascotas.ts` | Los de crear + `quitar_foto` | Redirige a `/mascotas/{id}` |
| `eliminarMascota(id)` | `src/acciones/mascotas.ts` | id (UUID) | Borra la mascota, sus vacunas y su foto; redirige a `/mascotas` |
| `registrarVacuna(prev, formData)` | `src/acciones/vacunas.ts` | `mascota_id`, `vacuna_id`, `fecha_aplicacion`; `veterinario`, `lote`, `costo`, `observaciones` opcionales | Calcula `proxima_fecha`; redirige a `/mascotas/{mascota_id}` |
| `actualizarVacuna(id, prev, formData)` | `src/acciones/vacunas.ts` | Los de registrar | Recalcula la serie; redirige a la ficha |
| `eliminarVacuna(id)` | `src/acciones/vacunas.ts` | id (UUID) | Recalcula la serie; redirige a la ficha |

Errores posibles: sesión vencida (`MENSAJE_SESION`), datos inválidos (`MENSAJE_REVISA` + `errores` por campo),
registro inexistente o de otro usuario, o error del servidor (mensaje genérico; el detalle va solo al log).

## Rutas HTTP

| Método y ruta | Acceso | Parámetros | Respuesta |
|---|---|---|---|
| `GET /api/pdf/carnet/{mascotaId}` | Sesión | `mascotaId` (UUID) | `200 application/pdf` (carnet de vacunación) · `401` sin sesión · `404` si no existe o no es del usuario · `500` |
| `GET /api/pdf/reporte?mascota=&periodo=` | Sesión | `mascota` (UUID, opcional) · `periodo` = `todo` \| `12m` \| `anio` \| `anio-anterior` (por defecto `todo`) | `200 application/pdf` (informe con los mismos filtros que `/reportes`) · `401` · `500` |
| `GET /api/salud` | **Pública** | — | `200 {"ok":true,"baseDeDatos":"activa","catalogo":10,"fecha":"…"}` · `503 {"ok":false,…}`. No devuelve datos de usuarios; sin caché. La llama la tarea diaria `.github/workflows/mantenimiento.yml`. |

Ejemplo:

```bash
curl https://vacupet.vercel.app/api/salud
# {"ok":true,"baseDeDatos":"activa","catalogo":10,"fecha":"2026-12-11T03:22:34.586Z"}
```
