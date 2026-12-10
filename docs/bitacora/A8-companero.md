# A8 · Mascota compañera (estilo tamagotchi)

## Qué hice
Reemplacé el stub `Companero` por una mascota compañera flotante que aparece en todas las páginas de la zona
privada (ya montada por el orquestador en `src/app/(app)/layout.tsx` dentro de `<Suspense fallback={null}>`).

- **Botón circular** fijo abajo a la derecha (`bottom-20 right-4` en móvil, por encima de la barra inferior;
  `sm:bottom-6 sm:right-6` en escritorio), 64 px, con `<AvatarMascota>` (foto del usuario o avatar ilustrado),
  anillo emerald y sombra. Punto rojo si la mascota tiene una vacuna vencida o próxima.
- **Burbuja de saludo:** al cargar, una vez por sesión del navegador (`sessionStorage`), dice "¡Woof!" (perro) o
  "¡Miau!" (gato) y desaparece a los 4 s. Con el chat cerrado y la pestaña visible, cada 90 s dice una frase
  corta según su necesidad más baja (o algo feliz si todo está bien).
- **Panel de chat** (popover anclado al botón, `role="dialog"`, ancho `min(20rem, 100vw-2rem)`, cabe a 390 px):
  encabezado con avatar y nombre, mensajes en burbujas en primera persona, avisos reales de vacunas
  ("¡Me toca la vacuna Rabia en 5 días!") con enlace "Ver mi ficha" a `/mascotas/{id}`, barras de necesidades,
  botones de acción y "Cambiar compañera" si hay más de una mascota. Se cierra con la X, Escape o click fuera;
  al abrir, el foco va al botón cerrar y al cerrar vuelve al botón flotante.
- **Tamagotchi:** 4 necesidades (Comida, Paseo/Juego, Baño/Aseo, Cariño) de 0 a 100 que bajan con el tiempo real
  (cálculo por marca de tiempo, persistido en `localStorage` por id de mascota). Acciones: Dar de comer,
  Pasear/Jugar, Bañar/Cepillar, Acariciar; suben la barra y la mascota responde con una frase.
- Animaciones con transiciones de Tailwind (`starting:`), desactivadas con `motion-reduce:`. Sin emojis.

## Archivos
| Archivo | Tipo |
|---|---|
| `src/components/companero/Companero.tsx` | reemplazado – componente de servidor (carga datos y arma props mínimas) |
| `src/components/companero/CompaneroFlotante.tsx` | nuevo – componente cliente (botón, burbuja, panel de chat) |
| `src/components/companero/almacen.ts` | nuevo – acceso seguro a local/sessionStorage + hook `useAlmacenLocal` |
| `src/lib/companero/necesidades.ts` (+ `.test.ts`) | nuevo – decaimiento, acciones, niveles, (de)serialización |
| `src/lib/companero/mensajes.ts` (+ `.test.ts`) | nuevo – saludo, frases por especie/necesidad, avisos de vacuna, mensajes al abrir |
| `src/lib/companero/seleccion.ts` (+ `.test.ts`) | nuevo – mascota principal, compañera elegida, avisos por mascota, claves de storage |

No toqué archivos fuera de mis carpetas.

## Decisiones
- **Datos del servidor:** `listarMascotas()` + `listarVacunasUsuario()` en paralelo (en vez de
  `cargarDatosReportes()`, que además trae el catálogo, innecesario aquí). Alertas con `alertas()` + `hoyISO()`
  de `src/lib/dominio`. Fotos con `urlsFotosFirmadas()` (una sola llamada). Al cliente solo llegan id, nombre,
  especie, avatar, URL firmada y hasta 3 avisos `{vacuna, estado, diasRestantes}` por mascota.
- **Principal:** `principal === true`; si ninguna, la de `created_at` más antiguo (`ordenarCandidatas`). La
  elección del selector se guarda en `localStorage` (`vacupet:companero:seleccion`) y se ignora si esa mascota
  ya no existe.
- **Errores:** si la carga falla (o no hay mascotas) devuelve `null` y no rompe la página
  (`unstable_rethrow` como `BannerAlertas`).
- **Hidratación sin diferencias:** el almacenamiento se lee con `useSyncExternalStore` (snapshot `null` en el
  servidor). Si el navegador bloquea el almacenamiento, se usa una copia en memoria y valores por defecto (80).
- **Tasas (puntos/hora):** comida 6, paseo/juego 5, baño/aseo 1.5, cariño 4. Pasear también baja un poco comida
  e higiene. Al abrir se muestran como máximo 2 necesidades por debajo de 60, de la más baja a la más alta.
- **Pureza:** toda la lógica recibe `ahora` y `aleatorio` inyectados (56 pruebas Vitest).
- La regla `react-hooks/purity` marca `Date.now()` aunque esté en un manejador; se envolvió en `marcaDeTiempo()`.
- Íconos de acción: `veterinaria` (comida, no hay ícono de plato), `mascotas`, `cuidado`, `corazon`.
  Si A6 agrega un ícono de comida, conviene cambiarlo en `ICONO_ACCION`.

## Verificación
`npm run typecheck`, `npm run lint` y `npm test` (33 archivos, 390 pruebas) pasan. `npm run build` no se pudo
completar por `EPERM` al borrar `.next/` (carpeta bloqueada por otro proceso, probablemente `next dev` u otro
agente compilando); no es un error de código.
