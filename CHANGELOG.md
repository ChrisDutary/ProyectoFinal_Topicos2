# Historial de cambios (CHANGELOG)

Cambios de VacuPet por fase, con las **fechas reales** de los commits. Formato inspirado en
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). El detalle de cada fase está en
[docs/BITACORA.md](docs/BITACORA.md) y en su issue.

## [Entrega final] · 2026-12-16 · #14
### Agregado
- Specs en [`docs/specs/`](docs/specs/): outcome, arquitectura, reglas de negocio, API, modelo de datos, criterios de
  aceptación y AI log.
- Diagrama de arquitectura **final** (`docs/img/arquitectura-final.png`) junto al **original** de la Etapa 2.
- Este CHANGELOG y la sección del README *Cómo identificar el trabajo humano y el de los agentes*.
- Issues #1–#13 y PRs #16–#18 retroactivos, con la fecha real en el texto.

## [Fase 7] · 2026-12-10 / 2026-12-11 · #13 · PR #18
### Cambiado
- Portada: *Crear cuenta gratis* / *Ya tengo cuenta* (sin sesión) y *Entrar a VacuPet* / *Ver a mis mascotas* (con sesión);
  descripción nueva y 8 tarjetas de funciones (`43f9473`).
- Mascota compañera de 64 px a 52 px, **arrastrable**, con posición guardada y botón *Volver a su lugar*; pista al aparecer.
### Corregido
- El panel de la compañera se salía 2 px en el celular cuando estaba a la izquierda.
### Documentación
- Manual y bitácora de la Fase 7 (`c882c1b`).

## [Fase 6b] · 2026-12-10 · #12 · PR #17
### Cambiado
- Cuidado: fondo neutro, selector de especie en verde, pestaña con el color de su tema, celeste en lugar de morado (`3ba57a4`).

## [Fase 6] · 2026-12-10 · #11 · PR #16
### Agregado
- **Inicio** como primera pantalla; el panel de gráficas pasa a *Reportes → Panel de gráficas*; `/dashboard` redirige a `/inicio`.
- **Mascota compañera** estilo tamagotchi con necesidades y avisos de vacunas.
- Sección **Cuidado** con 26 guías, modales, favoritos y lista semanal.
- Datos opcionales de la mascota y mascota principal (migración `0003`) (`230e3b6`).
### Documentación
- Manual reorganizado en 16 secciones, README y resumen de IA (`6f33d81`).

## [Fase 5c] · 2026-12-09 · #10
### Agregado
- Tarea diaria de GitHub Actions que visita `GET /api/salud` para que Supabase no se pause (`27b4790`).
### Cambiado
- Filtros de Reportes más legibles.

## [Fase 5b] · 2026-12-09 · #10
### Cambiado
- Avatares a color por raza; manual y capturas actualizados (`642dada`, `a9a1546`).

## [Fase 5] · 2026-12-09 · #9
### Cambiado
- Identidad visual propia: logo, íconos lineales sin emojis y avatares elegibles (migración `0002`).
- Reportes rediseñados por mascota, sin desborde en el celular (`3dacc02`).
- Cobertura de SonarCloud medida sobre la lógica de negocio `src/lib` (`408f7e0`, `7bb63be`).

## [Fase 4] · 2026-12-09 · #8
### Agregado
- Manual de usuario con capturas, resumen del uso de IA y cierre del proyecto (`f15e306`, `2cfc0c9`).

## [Corrección] · 2026-12-09 · #7
### Corregido
- Columna *Total* oculta en las tablas de gastos de Reportes (`590d488`).

## [Fase 3c] · 2026-12-09 · #6
### Agregado
- Análisis de SonarCloud desde el CI con cobertura; ejecución manual del CI (`1dec503`, `2e1199c`, `c3f61d0`).
### Corregido
- Los 5 hallazgos de SonarCloud → Quality Gate OK (`c951c9e`).

## [Fase 3b] · 2026-12-09 · #5
### Agregado
- Despliegue en Vercel (https://vacupet.vercel.app) y capturas en el README (`f323c2d`).

## [Fase 3a] · 2026-12-09 · #4
### Agregado
- 17 pruebas end-to-end con Supabase y Clerk reales, incluido el aislamiento entre usuarios (`340ad3d`).

## [Fase 2] · 2026-12-08 · #3
### Agregado
- Pantallas de mascotas, vacunas, esquema, calendario y alertas; reportes, dashboard y PDF (`4fc40bb`).

## [Fase 1] · 2026-12-08 · #2
### Agregado
- Lógica de dominio con TDD, servicios, Server Actions, validación zod y CI en GitHub Actions (`5e1155d`).
### Corregido
- El CI genera los tipos de rutas de Next antes de `tsc` (`33393e6`).

## [Fase 0] · 2026-12-08 · #1
### Agregado
- Base del proyecto: Next.js 16, Clerk, Supabase, esquema SQL inicial, reglas del equipo y contratos (`aa694f7`).
