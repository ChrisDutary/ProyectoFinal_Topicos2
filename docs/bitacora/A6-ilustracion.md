# A6 · Ilustración (logo, íconos y avatares)

## Qué hice
Reemplacé los marcadores de posición de `src/components/marca` por dibujos SVG propios en estilo
**minimalista lineal**, sin cambiar ninguna firma exportada (`Icono`, `Logo`, `AvatarIlustrado`,
`NOMBRES_ICONO`, `NombreIcono`). Creé el favicon SVG, pruebas Vitest y una hoja de muestra para revisión visual,
que revisé con capturas del navegador de Orca e iteré (pastor alemán, bulldog francés, husky, siamés y salchicha
se redibujaron tras la primera revisión).

## Archivos
| Archivo | Tipo |
|---|---|
| `src/components/marca/index.tsx` | modificado – componentes; ahora toman los dibujos de los `Record` y exportan `DIBUJO_LOGO` |
| `src/components/marca/nombres.ts` | nuevo – `NOMBRES_ICONO` / `NombreIcono` (se reexportan desde `index.tsx`, mismos 22 nombres) |
| `src/components/marca/dibujos-iconos.tsx` | nuevo – `DIBUJOS_ICONO: Record<NombreIcono, ReactNode>` (24×24) |
| `src/components/marca/dibujos-avatares.tsx` | nuevo – `DIBUJOS_AVATAR: Record<AvatarId, ReactNode>` (64×64) + piezas comunes |
| `src/components/marca/marca.test.ts` | nuevo – 44 pruebas + generador opcional de la hoja de muestra |
| `src/app/icon.svg` | nuevo – favicon (escudo + huella, `#059669` sobre transparente) |
| `src/app/favicon.ico` | eliminado – Next usa `icon.svg` (`<link rel="icon" type="image/svg+xml" sizes="any">`) |
| `docs/img/marca/muestra.html`, `docs/img/marca/muestra.png` | nuevos – hoja de revisión y su captura |

No se agregaron ni quitaron nombres de íconos ni ids de avatares.

## Decisiones de estilo
- **Trazo único `currentColor`**, `fill="none"`, extremos y uniones redondeados. Grosor: 1.75 en íconos (24×24),
  2 en avatares (64×64) y en el logo. El color lo pone el contenedor (`text-emerald-600`, etc.).
- **Únicos rellenos:** ojos y nariz de los avatares, y la huella del logo, siempre con `fill="currentColor"`.
  La huella del logo va sólida porque a 16 px (favicon) una huella de contorno se vuelve una mancha ilegible.
- Los "puntos" de los íconos (calendario, info, alerta, perro, gato) son trazos `h.01` con linecap redondo.
- **Familia de avatares:** todas las caras de frente, cabeza en x≈14–50 / y≈14–51, ojos en y≈30–35 y nariz en
  y≈37–43. Se comparten piezas (`ojos`, `ojosGato`, `hocicoPerro`, `hocicoGato`, `CABEZA_GATO`) para que el
  tamaño de ojos, trufa, boca y bigotes sea igual en todas las razas.
- `festoneado()` genera contornos de arcos (rizos del poodle, melena del persa) de forma paramétrica.
- Componentes de servidor puros (sin `"use client"`, sin estado). `Icono` es `aria-hidden` salvo que reciba
  `titulo` (entonces `role="img"` + `<title>`). `AvatarIlustrado` siempre `role="img"` con `aria-label`.

## Cómo se distingue cada raza
| Avatar | Rasgos |
|---|---|
| Mestizo | orejas asimétricas (una caída, otra semi-alzada) y mancha alrededor de un ojo |
| Labrador | cabeza ancha, orejas triangulares pegadas, cejas y hocico ancho |
| Beagle | orejas largas redondeadas + franja blanca central (dos líneas) |
| Chihuahua | cabeza de "manzana", orejas enormes erguidas hacia afuera, ojos grandes, hocico pequeño |
| Pastor alemán | orejas altas en punta, hocico largo en cuña, línea de máscara en "V" sobre los ojos |
| Husky | orejas triangulares, melena en mejillas, pico de la máscara en la frente, ojos claros (círculo con pupila) |
| Poodle | copete y orejas de rizos (contorno festoneado), cara estrecha |
| Bulldog francés | orejas de murciélago anchas y redondeadas, cara ancha, arruga en la frente y belfos |
| Dálmata | orejas caídas medianas y manchas como pequeños círculos de trazo |
| Salchicha | cabeza estrecha y alargada, orejas muy largas que caen por debajo del hocico |
| Gato común | cabeza base con interior de orejas y bigotes |
| Siamés | cabeza en cuña, orejas grandes con puntas rayadas, máscara alrededor de ojos y nariz |
| Persa | melena festoneada, orejas pequeñas, cara chata (nariz alta entre los ojos) |
| Atigrado | "M" en la frente y rayas en las mejillas |
| Negro | ojos grandes redondos con pupila rasgada y mechón en la frente (sin interior de orejas) |
| Azul ruso | orejas altas y anchas, ojos almendrados con pupila, comisuras hacia arriba ("sonrisa rusa") |

## Logo y favicon
Escudo (protección) con huella sólida dentro (mascotas). Probado a 16, 28, 32 y 64 px en la hoja de muestra.
`src/app/icon.svg` repite los mismos trazos con color fijo `#059669` (un favicon no hereda `currentColor`).
Si se cambia el logo, actualizar `DIBUJO_LOGO` en `index.tsx` **y** `icon.svg`.

## Cómo agregar un avatar nuevo
1. Agregar la entrada en `AVATARES` de `src/lib/marca/avatares.ts` (`id` = `perro-…` / `gato-…`).
2. TypeScript marcará `DIBUJOS_AVATAR` como incompleto: agregar ahí su dibujo (viewBox 64×64), reutilizando
   `ojos`/`ojosGato`, `hocicoPerro`/`hocicoGato` y respetando la zona de cabeza, ojos y nariz descrita arriba.
3. `npm test` comprueba que tenga dibujo propio, distinto de los demás y sin colores fijos.
4. Regenerar la hoja de revisión y mirarla:
   `MUESTRA_MARCA=1 npx vitest run src/components/marca` → `docs/img/marca/muestra.html`
   (en PowerShell: `$env:MUESTRA_MARCA=1; npx vitest run src/components/marca`).

Agregar un ícono es igual: nombre en `nombres.ts` y dibujo en `DIBUJOS_ICONO`.

## Pruebas (`src/components/marca/marca.test.ts`)
- Cada `AvatarId` y cada `NombreIcono` renderiza (con `React.createElement` + `renderToStaticMarkup`) un SVG con el
  viewBox correcto y al menos 2 elementos de dibujo distintos de los del marcador.
- Ningún `fill`/`stroke` distinto de `none` o `currentColor`.
- Todos los dibujos son distintos entre sí; accesibilidad (`aria-hidden`, `role="img"`, `<title>`, `aria-label`).
- Logo con escudo + huella y texto opcional.

## Muestra
![Hoja de muestra de la marca](../img/marca/muestra.png)

## Verificación
- `npm test`: 25 archivos, 279 pruebas OK (44 de marca; la hoja de muestra queda "skipped" sin `MUESTRA_MARCA`).
- `npm run lint`: sin errores.
- `npm run typecheck`: sin errores en `marca`; los 9 errores existentes están en `src/app/(app)/reportes/page.tsx`
  (trabajo en curso de A4, no relacionado).

---

## Fase 5b · Avatares a color
Tras ver la hoja de muestra, el estudiante pidió que los **avatares** fueran a color, como su hoja de referencia
(caras de razas de frente, estilo flat). Los **íconos y el logo no cambian**: siguen lineales con `currentColor`.

### Qué cambió
- `dibujos-avatares.tsx` reescrito: rellenos planos + contorno oscuro uniforme `CONTORNO = #3b2f2f` (2 px a 64×64,
  extremos redondeados). Ojos negros con brillo blanco (husky con iris azul; gatos con iris de color, pupila vertical
  y brillo), hocico más claro, trufa oscura con brillo, lengua o interior de orejas rosados.
- Las manchas internas van sin trazo y, cuando tocan el borde, se vuelve a trazar el contorno de la cabeza encima
  (no se usan `clipPath` ni `id`, así no hay choques de ids si un avatar aparece varias veces en la página).
- Se exporta `PALETAS` (`Record<AvatarId, …>`) con los colores de cada raza, y `CONTORNO`.
- `AvatarIlustrado` (index.tsx): el `<svg>` raíz ya no usa `currentColor`; fija `fill="none"` y `stroke={CONTORNO}`
  y cada forma define su `fill`. Firma, `role="img"`, `aria-label` y `data-avatar` se mantienen.
- Pruebas: cada avatar debe tener **≥ 3 colores de relleno**, solo colores hex o `none` (sin `currentColor`) y
  **paletas distintas entre sí**; los íconos y el logo siguen limitados a `currentColor`/`none`. 45 pruebas de marca.
- Hoja de muestra regenerada con una fila extra "sobre fondo neutro (stone-100)" para comparar contenedores.

### Paleta por raza
| Avatar | Pelo | Claro (hocico/zonas) | Oscuro / manchas | Ojos | Rasgos |
|---|---|---|---|---|---|
| Mestizo | marrón `#b27b4e` | crema `#efd7b8` | café `#7a5236` | negros | oreja caída oscura, otra semi-alzada, parche en un ojo, lengua |
| Labrador | dorado `#e4b56d` | crema `#f6e2bb` | orejas `#c9944b` | negros | cabeza ancha, orejas pegadas, lengua |
| Beagle | fuego `#c9843f` | blanco `#fbf6ee` | capa negra `#3f3534`, orejas `#8a5426` | negros | tricolor, franja blanca, orejas largas |
| Chihuahua | beige `#e6be8a` | `#f8e8cf` | interior de orejas rosado `#f2a7a5` | negros grandes | orejas enormes erguidas |
| Pastor alemán | fuego `#c98945` | `#e9c99a` (cejas) | negro `#3a3130` (orejas, frente, hocico) | negros | negro y fuego, hocico largo |
| Husky | gris `#8e98a3` | blanco `#f6f5f2` | interior rosado | **azules** `#5aaee8` | capa gris con pico, cejas blancas, melena |
| Poodle | albaricoque `#eab07a` | `#f5cfa2` (cara) | orejas `#d2925a` | negros | copete y orejas de rizos |
| Bulldog francés | crema `#ddb07c` | `#f1d6b2` | máscara `#54413a`, orejas rosadas | negros | orejas de murciélago, cara ancha |
| Dálmata | blanco `#fbf8f2` | — | manchas negras `#3a3232`, una oreja negra | negros | manchas en cabeza y oreja |
| Salchicha | marrón rojizo `#b4562c` | `#d38451` | orejas `#82391b` | negros | cabeza larga, orejas muy largas |
| Gato común | naranja `#f0a24e` | blanco `#fdf2e2` | rayas `#c46e22` | verde-amarillo `#b9cf3e` | atigrado naranja |
| Siamés | crema `#f4e8d2` | — | máscara y orejas `#5b4336` | **azules** `#5aa6e6` | cabeza en cuña, máscara |
| Persa | crema `#ead7b8` | cara `#fbf1e2` | melena `#d8bd94` | cobre `#e08a2e` | melena festoneada, cara chata |
| Atigrado | gris `#a19c98` | blanco `#f2efea` | rayas y "M" `#5d5856` | verdes `#8cc63f` | "M" en la frente |
| Negro | negro suave `#3a3435` | bigotes `#d8d1cb` | orejas `#6e5358` | amarillo verdoso `#d4dc45` | ojos grandes |
| Azul ruso | gris azulado `#8494a7` | `#a9b5c4` | nariz `#5b6778` | **verdes** `#5dc274` | orejas altas, ojos almendrados, sonrisa |

Comunes: contorno `#3b2f2f`, ojos `#2b2222`, brillo `#ffffff`, trufa `#2f2626`, rosado `#f2a7a5`, lengua `#ec8a8c`.

### Contenedor
Todos se leen bien a 40 px sobre `bg-emerald-50`. Sobre un neutro claro (`bg-stone-100`) los colores cálidos
(labrador, chihuahua, persa) se ven algo más limpios; se recomendó al orquestador valorar ese fondo en `AvatarMascota`
(no se tocó, está fuera de `src/components/marca/`).

### Cómo agregar un avatar (a color)
Igual que antes, más: agregar su entrada en `PALETAS` (TypeScript también la exige), usar las piezas comunes
(`ojo`/`ojos`, `trufa`, `boca`, `ojoGato`, `naricitaGato`, `bigotes`) y dibujar en orden: orejas → cabeza →
manchas sin trazo → contorno de la cabeza encima → hocico → ojos → nariz/boca.

### Verificación (Fase 5b)
- `npm test`: 25 archivos, 280 pruebas OK (1 omitida: la hoja de muestra sin `MUESTRA_MARCA`).
- `npm run lint`: sin errores. `npm run typecheck`: sin errores.
- Captura actualizada: `docs/img/marca/muestra.png`.
