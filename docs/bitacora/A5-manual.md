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
