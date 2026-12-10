# A9 · Formulario de mascota con datos extra (opcionales)

## Qué se hizo
- **Validación** (`src/lib/validacion/mascotas.ts`): nuevos campos opcionales con los mismos límites que la
  migración `0003_datos_extra_mascota.sql`:
  - `sexo`: `""` → `null`; si no, `"macho"` | `"hembra"`.
  - `esterilizado`: `"si"` → `true`, `"no"` → `false`, `""` (No sé) → `null`; otro valor se rechaza.
  - `color` ≤ 40, `microchip` ≤ 30 (solo letras, números, guiones y espacios), `alergias` ≤ 300, `notas` ≤ 500.
  - `principal`: checkbox → `boolean` (sin marcar → `false`).
  - Helpers exportados: `aBooleanoOpcional`, `aCasilla` (también la usa `quiereQuitarFoto`). `CAMPOS_MASCOTA` actualizado.
- **Servicio** (`src/servicios/mascotas.ts`):
  - `desmarcarPrincipales(userId, exceptoId?)` (privada): `principal=false` en las demás mascotas del usuario
    (filtra por `user_id`). Se llama antes de insertar/actualizar con `principal: true` para respetar el índice
    único parcial. En la edición se ejecuta antes de subir la foto para no dejar fotos huérfanas si falla.
  - `esPrimeraMascota()` (nueva, filtra por `user_id`): `true` si el usuario aún no tiene mascotas.
- **Acciones** (`src/acciones/mascotas.ts`): solo se documentan los campos nuevos (la validación ya los cubre).
- **Formulario** (`src/components/mascotas/FormMascota.tsx`), en secciones:
  1. *Datos básicos* (obligatorios): nombre, especie, fecha de nacimiento.
  2. *Foto y avatar* (opcional): selector de avatar y foto con alerta instantánea (sin cambios de comportamiento).
  3. *Más sobre tu mascota (opcional)* en `<details>`: sexo (botones segmentados Macho / Hembra / Sin indicar),
     raza, color o pelaje, peso, esterilizado/a (Sí / No / No sé).
  4. *Salud (opcional)* en `<details>`: microchip, alergias o condiciones, notas.
  5. Casilla *Mostrar como mi mascota compañera* (explica que aparece flotando en la app).
  - Las secciones plegables se abren solas si ya tienen datos o algún error. Tras un error de validación se
    conservan todos los valores (incluidos radios y la casilla) con el patrón existente `useFormularioAccion`.
  - Mobile-first: grillas de 1 columna en móvil, segmentados de 3 columnas con `min-w-0`, sin desborde a 390 px.
- **Ficha** (`src/app/(app)/mascotas/[id]/page.tsx`): etiqueta "Compañera" si es principal; sexo, esterilizado/a,
  color y microchip en la lista de datos (solo si existen); alergias destacadas en ámbar; notas.
- **Tarjeta** (`TarjetaMascota.tsx`): sexo discreto junto a la edad.
- **Carnet PDF** (`src/components/pdf/documentos.tsx`): la ficha añade sexo, esterilizado, color y microchip si
  existen (sin tocar `src/lib/reportes`).
- Nuevo módulo puro `src/components/mascotas/datosExtra.ts` (`NOMBRE_SEXO`, `textoEsterilizado`,
  `etiquetaEsterilizado`, `datosExtraMascota`) compartido por ficha, tarjeta y PDF.

## Decisiones
- **Primera mascota = compañera por defecto, pero desde la UI:** en `/mascotas/nueva`, si el usuario no tiene
  mascotas, la casilla "compañera" viene marcada (`sugerirPrincipal`). El servidor respeta siempre lo enviado:
  si el usuario la desmarca, no se fuerza. Así no hay sorpresas y la regla queda visible.
- El desmarcado previo y el insert/update no son atómicos (Supabase REST sin transacción). En el peor caso, si
  falla el segundo paso, el usuario se queda sin compañera, nunca con dos (el índice único lo impide).
- La etiqueta de esterilizado concuerda con el sexo ("Esterilizada" / "Esterilizado" / "Esterilizado/a").

## Archivos
- Cambiados: `src/lib/validacion/mascotas.ts`, `src/lib/validacion/mascotas.test.ts`, `src/servicios/mascotas.ts`,
  `src/acciones/mascotas.ts`, `src/components/mascotas/FormMascota.tsx`, `src/components/mascotas/TarjetaMascota.tsx`,
  `src/app/(app)/mascotas/nueva/page.tsx`, `src/app/(app)/mascotas/[id]/page.tsx`,
  `src/components/pdf/documentos.tsx`, `src/components/pdf/documentos.test.ts`.
- Creados: `src/components/mascotas/datosExtra.ts`, `src/components/mascotas/datosExtra.test.ts`.

## Requisito
- Requiere aplicar `supabase/migrations/0003_datos_extra_mascota.sql`; sin ella, crear/editar mascotas falla
  porque el insert/update envía las columnas nuevas.

## Verificación
- `npm run lint` y `npm test` (361 pruebas) pasan. `npm run typecheck` solo falla en
  `src/components/companero/Companero.tsx` (falta `./CompaneroFlotante`, de otro agente en curso).
