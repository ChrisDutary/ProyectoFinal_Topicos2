# Bitácora · A5 Documentación (manual de usuario)

## Qué hice
Escribí `docs/MANUAL_USUARIO.md`: manual en español para el dueño de mascota sin conocimientos técnicos.
Incluye introducción y requisitos, índice con enlaces, 13 secciones paso a paso (cuenta y sesión, panel,
mascotas, ficha e historial, registrar vacuna, estados, banner de alertas, esquema, calendario, reportes,
carnet PDF, eliminar, uso en el celular), 10 preguntas frecuentes y el aviso
"Información referencial. Consulte a su médico veterinario." al inicio y al final.

Las 17 capturas de `docs/img/` están embebidas con rutas relativas (`img/<archivo>.png`) y texto
alternativo que describe lo que realmente se ve en cada una.

## Fuentes y verificación
- Leí README, historias de usuario, PROBLEMA_Y_OUTCOME y las bitácoras de A3 y A4, y revisé cada captura.
- Confirmé en el código (solo lectura) los textos y comportamientos que el manual cita: formulario de vacuna
  (`FormVacuna.tsx`: fecha por defecto hoy, `min` nacimiento / `max` hoy, grupos Esenciales/Opcionales,
  vista previa de la próxima fecha, datos opcionales), formulario de mascota (peso "Ejemplo: 4,5", quitar
  foto, especie bloqueada si hay vacunas), mensajes de confirmación al eliminar, textos del banner
  (incluido "Todo al día" y que no aparece si no hay vacunas), motivos de faltantes, campos de la ficha
  informativa, enlaces del calendario a la ficha, títulos de las 7 pestañas de reportes y el catálogo
  semilla (DHPP: 3 dosis cada 3 semanas + refuerzo de 12 meses; Leptospirosis: 2 dosis).

## Decisiones
- **Indicadores de éxito** reflejados donde aplican: registro de vacuna < 1 minuto (sección 5), alertas 15 días
  antes (secciones 6 y 7), PDF en 2 clics (secciones 10 y 11).
- **Ejemplo de serie inicial vs refuerzo** con DHPP (mismas fechas que HU-11) y la antirrábica de dosis única.
- La FAQ de "vencida con serie incompleta" usa el caso real de las capturas (Leptospirosis de Nono, 1 de 2 dosis).
- "Development mode" se explica como la versión de pruebas de Clerk, sin alarmar al usuario.
- No se documentan funciones inexistentes (p. ej. exportación a Excel, notificaciones por correo).
- Sin datos sensibles: las capturas usan datos de prueba y no se mencionan correos ni llaves.

## Archivos
- Creado: `docs/MANUAL_USUARIO.md`
- Creado: `docs/bitacora/A5-manual.md`

## Pendientes / propuestas
- No hay capturas de las pestañas Faltantes, Vencidas y Veterinarias ni del formulario de edición; se
  describen con base en el código. Se podrían agregar si se quiere un manual 100 % ilustrado.
- Enlazar el manual desde el README (fuera de mi alcance en esta tarea).

---

# Fase 5 · Actualización del manual (sin emojis, avatar, alerta de foto y reportes nuevos)

## Qué cambié en `docs/MANUAL_USUARIO.md`
1. **Sin emojis:** quité los de los avisos (referencial, Development mode, privacidad, atajo), las tablas de
   indicadores y estados, el historial y el banner. Los estados se describen por nombre y color: *Al día*
   en verde, *Próxima* en ámbar (antes "amarillo"), *Vencida* en rojo; el banner, por su color e ícono
   (triángulo, reloj, marca de visto). Quité también los "+" y "→" de los nombres de botones, que ahora
   son íconos.
2. **Sección 3 (mascota):** fila *Avatar* en la tabla de campos; subsecciones nuevas **"El avatar de tu
   mascota"** (16 avatares: 10 perros y 6 gatos con sus nombres; solo los de la especie elegida; por
   defecto Mestizo / Común; la foto tiene prioridad y el avatar queda guardado; "Cambiar avatar" desde la
   ficha) y **"Si la foto no se puede usar"** (JPG/PNG/WEBP, máx. 2 MB, alerta inmediata con los dos
   mensajes reales, el archivo se descarta) con `manual-alerta-foto.png` y `manual-movil-nueva-mascota.png`.
   En Editar: cambiar avatar y el texto real "Quitar la foto actual (se usará el avatar)".
3. **Sección 4 (ficha):** el texto alternativo describe la captura nueva (Michi con avatar y "Cambiar
   avatar"); el ejemplo de "Reemplazada" ya no dice "en la captura" porque la ficha retomada es la de Michi.
4. **Sección 10 (Reportes) reescrita:** frase resumen + indicadores (Vencidas, Sin aplicar, En 15 días,
   Gasto); filtros en chips (mascota; período Todo / Últimos 12 meses / Este año / Año pasado, que solo
   afecta historial y gastos); tarjeta por mascota (Carnet PDF, Protección %, Qué hacer ahora con
   Registrar, Próximas dosis, Gasto en vacunas, historial plegable); "Todas tus mascotas" (gasto por mes,
   dónde se vacunaron); Descargar PDF con nombres de archivo. Usa `manual-reportes.png` y
   `manual-movil-reportes.png`. Se eliminaron las referencias a las 4 capturas borradas y a las 7 pestañas.
5. **Sección 11:** el carnet también se descarga desde la tarjeta de Reportes.
6. **Sección 13 (celular):** segunda tabla de capturas (Nueva mascota, Reportes), textos alternativos
   actualizados y las diferencias reales (grilla de avatares en 3 columnas, reportes sin desplazamiento
   lateral; se quitó "las tablas se deslizan hacia los lados").
7. **Índice:** subentradas para el avatar y la foto. **FAQ:** actualizada la del gasto (ya no hay pestaña
   *Gastos*; se menciona el filtro de período) y nuevas "¿Cómo cambio el avatar de mi mascota?" y
   "¿Por qué no se sube mi foto?".

## Fuentes
Bitácora general (Fase 5), A3, A4 y A6; revisé las capturas retomadas y confirmé en el código los textos
citados: `FormMascota.tsx` (textos del avatar y de quitar foto), `src/lib/ui/foto.ts` (mensajes de la
alerta), `src/lib/marca/avatares.ts` (nombres y avatar por defecto), la ficha (`Cambiar avatar` solo sin
foto), `BannerAlertas.tsx` y `TarjetaReporteMascota.tsx` ("Nada pendiente por ahora", "Cuando tenga la
edad", "Ver historial").

## Verificación
Script de Node sobre el manual: 19 referencias `img/...`, **0 rutas inexistentes**; **0 emojis**
(`\p{Extended_Pictographic}`); 0 anclas internas rotas; ninguna mención a
`manual-reportes-historial/proximas/gastos/cumplimiento.png`.

## Archivos
- Cambiado: `docs/MANUAL_USUARIO.md`
- Cambiado: `docs/bitacora/A5-manual.md` (esta sección)
