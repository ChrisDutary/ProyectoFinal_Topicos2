# Reglas de negocio

> Versión completa con ejemplos: [ARQUITECTURA.md § 7](../ARQUITECTURA.md#7-reglas-de-negocio).
> **Información referencial. Consulte a su médico veterinario.**

Todas son funciones **puras** con pruebas Vitest al lado (`*.test.ts`).

| # | Regla | Dónde |
|---|---|---|
| RN-01 | **Próxima fecha:** se numeran las dosis de esa vacuna para esa mascota por fecha. Si la dosis *k* < `dosis_iniciales`, la próxima es `fecha + intervalo_inicial_semanas`; si no, `fecha + intervalo_refuerzo_meses`. Si el día no existe en el mes destino, se usa el último día del mes. | `src/lib/dominio/fechas.ts` |
| RN-02 | La próxima fecha la calcula **siempre el servidor**; el usuario nunca la escribe. Al crear, editar o borrar una dosis se **recalcula toda la serie**. | `src/servicios/vacunas.ts` |
| RN-03 | **Estado** (solo la última dosis de cada vacuna): `días < 0` → vencida (rojo) · `0–15` → próxima (amarillo) · `> 15` → al día (verde). `DIAS_ALERTA = 15`. | `src/lib/dominio/estados.ts` |
| RN-04 | **Esquema recomendado:** cada vacuna de la especie queda como pendiente por edad, aplicada, faltante (`sin_aplicar`, `serie_incompleta`, `refuerzo_vencido`) u opcional. | `src/lib/dominio/esquema.ts` |
| RN-05 | **Cumplimiento** = obligatorias aplicadas ÷ obligatorias que ya corresponden por edad (100 % si no corresponde ninguna). Las opcionales no cuentan. | `src/lib/dominio/esquema.ts` |
| RN-06 | **Reportes:** filtros por mascota y período (`todo`, `12m`, `anio`, `anio-anterior`); gasto por mascota, mes y año (costos vacíos se ignoran). | `src/lib/reportes/` |
| RN-07 | "Hoy" se calcula en la zona horaria **America/Panama**; fechas como texto `YYYY-MM-DD`. | `src/lib/dominio/fechas.ts` |
| RN-08 | **Aislamiento:** cada usuario solo ve, edita y borra sus datos (filtro `user_id` en toda consulta). | `src/servicios/*` |
| RN-09 | **Mascota:** nombre, especie (perro/gato) y fecha de nacimiento obligatorios; edad máxima 30 años; foto opcional jpg/png/webp de hasta 2 MB (se verifica el contenido real). | `src/lib/validacion/` |
| RN-10 | **Mascota principal:** como máximo una por usuario (índice único parcial en la BD). La primera mascota es principal por defecto. | `supabase/migrations/0003_*` |
| RN-11 | **Mascota compañera:** las necesidades empiezan en 80 y bajan por hora (comida 6, paseo 5, cariño 4, baño 1,5). Acciones: comer +40; pasear +35 (comida −5, baño −5); bañar +60 (cariño +5); acariciar +30. Niveles: bien ≥ 60, regular ≥ 30. | `src/lib/companero/necesidades.ts` |
| RN-12 | **Posición de la compañera:** se limita a la ventana y no tapa la barra inferior del celular; un movimiento de menos de 6 px cuenta como toque. | `src/lib/companero/posicion.ts` |
| RN-13 | **Cuidado:** las guías se muestran por especie y por pestaña (Aseo, Salud, Rutina); los favoritos y la lista semanal se guardan en el navegador y la lista se reinicia sola cada lunes. | `src/lib/cuidado/` |
