# A10 · Sección "Cuidado" (aseo de perros y gatos)

## Qué hice
Nueva página `/cuidado` (la pestaña ya existía en la navegación) con guías de **aseo**, **salud** y **rutina**,
inspirada en la app de referencia del usuario:

- Título grande "Cuidado" y, a la derecha, el avatar y nombre de la mascota de la especie elegida (`<AvatarMascota>`).
- Selector **Perro / Gato**. Por defecto: la especie de la mascota principal, si no la de la primera; sin mascotas, perro.
- Control segmentado tipo píldora **Aseo | Salud | Rutina** (`role="tablist"`, flechas/Inicio/Fin).
- **Tarjeta destacada** de color intenso por pestaña (Aseo: ciruela "Esquema básico de aseo"; Salud: petróleo
  "Revisión semanal en casa"; Rutina: teja "Un día ideal") con "Especial para {mascota | tu perro/gato}",
  botón blanco "Ver" e ilustración plana de utensilios.
- **Grilla** de tarjetas pastel (2 columnas en móvil, 3 en escritorio) con ilustración y título; cada una con
  botón **corazón** (favorito en `localStorage`) y un filtro "Favoritos (n)".
- Al tocar una tarjeta se abre un **modal** `<dialog>` nativo (`showModal()`): cierra con X, Escape o tocando el
  fondo; foco atrapado por el navegador; en móvil es hoja inferior (92dvh) con scroll interno; en escritorio, centrado.
  Muestra ilustración, frecuencia recomendada, materiales, pasos numerados, consejos y la nota
  "Consulta a tu veterinario ante cualquier duda".
- **Lista de verificación** semanal interactiva (por especie, guardada en `localStorage`), con barra de progreso,
  botón "Reiniciar semana" y reinicio automático al empezar una semana nueva (lunes).
- Fondo cálido (`bg-amber-50/80`) solo dentro de la sección; no se tocó el layout.

## Archivos (todos nuevos)
| Archivo | Contenido |
|---|---|
| `src/app/(app)/cuidado/page.tsx` | Página; `<Suspense>` con `Contenido` async que carga `listarMascotas()` + fotos firmadas |
| `src/components/cuidado/SeccionCuidado.tsx` | Cliente: especie, pestañas, destacada, grilla, favoritos |
| `src/components/cuidado/ModalGuia.tsx` | Modal `<dialog>` con el detalle de la guía |
| `src/components/cuidado/ChecklistSemanal.tsx` | Checklist semanal interactivo |
| `src/components/cuidado/almacen.ts` | Hook `useValorGuardado` (useSyncExternalStore + localStorage con try/catch y copia en memoria) |
| `src/components/cuidado/colores.ts` | Clases Tailwind por color de tarjeta |
| `src/components/cuidado/ilustraciones.tsx` | `<IlustracionCuidado ilustracion=…/>`: 21 SVG planas a color (120×96) |
| `src/lib/cuidado/tipos.ts` | Tipos (`ElementoCuidado`, `Destacado`, `IlustracionId`…) |
| `src/lib/cuidado/contenido.ts` | 26 guías (aseo, salud, rutina) + destacados |
| `src/lib/cuidado/filtros.ts` | `elementosDe`, `destacadoDe`, `especieInicial`, `mascotaDeEspecie`, favoritos |
| `src/lib/cuidado/checklist.ts` | Tareas semanales por especie, `inicioSemana`, `parsearChecklist`, `alternarTarea`… |
| `src/lib/cuidado/*.test.ts` | 3 archivos, 29 pruebas |

## Decisiones
- **Contenido puro y tipado** en `src/lib/cuidado`; las pruebas validan ids únicos, que cada guía tenga
  frecuencia/materiales/pasos/consejos, que ambas especies tengan ≥3 tarjetas en cada pestaña, un destacado por
  especie y pestaña que apunta a una guía válida, ilustraciones conocidas y sin repetir en una grilla, y ausencia de emojis.
- Guías específicas: perro (baño, ojos y almohadillas, paseo), gato (arenero, bolas de pelo, baño solo si es necesario,
  rascador); compartidas (uñas, oídos, dental, parásitos, peso, señales de alerta, vacunas, juego, comida, descanso).
  Textos generales y prudentes (p. ej. no usar pasta dental humana, no usar antiparasitarios de perro en gatos).
- **localStorage sin desajustes de hidratación:** se lee con `useSyncExternalStore` (el servidor ve `null`); sin
  `setState` en efectos. Claves: `vacupet:cuidado:favoritos` y `vacupet:cuidado:checklist:{perro|gato}`
  (JSON `{ semana: "YYYY-MM-DD" (lunes), hechas: string[] }`). Si el almacenamiento falla, funciona en memoria.
- La fecha "hoy" la da el servidor (`hoyISO()`, America/Panama) para que el cálculo de la semana sea puro.
- Ilustraciones: mismo lenguaje que los avatares (relleno plano + contorno `CONTORNO` #3b2f2f importado de
  `marca/dibujos-avatares.tsx`, solo lectura). Se revisaron con una hoja de muestra renderizada (no se versionó).
- Nota del modal: texto propio en tuteo con el mismo estilo de `AvisoReferencial` (ese componente usa "Consulte a su
  médico veterinario", formal, y la tarea pedía "Consulta a tu veterinario ante cualquier duda").
- No se crearon íconos nuevos: se usan `corazon` (relleno con `fill="currentColor"` cuando es favorito),
  `cerrar`, `check`, `reloj`, `info`, `perro`, `gato` de `src/components/marca`.

## Verificación
`npm run typecheck`, `npm run lint` y `npm test` (33 archivos, 390 pruebas) pasan.
No se probó en navegador con sesión iniciada (la ruta exige Clerk); revisar en móvil a 390 px al integrar.
