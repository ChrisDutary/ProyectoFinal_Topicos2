# Historias de usuario · VacuPet

Historias de usuario con criterios de aceptación en formato **Dado / Cuando / Entonces**, agrupadas por
módulo. Cada historia indica el resultado del outcome o el indicador de éxito al que contribuye
(ver [`PROBLEMA_Y_OUTCOME.md`](PROBLEMA_Y_OUTCOME.md)).

**Actor:** "dueño" = persona registrada que tiene una o varias mascotas (perros o gatos).

### Indicadores de éxito

| Código | Indicador |
|---|---|
| **IE-1** | El usuario registra una vacuna en **menos de 1 minuto**. |
| **IE-2** | **100 %** de las próximas fechas se calculan sin intervención del usuario. |
| **IE-3** | La app alerta las vacunas próximas con **15 días** de anticipación. |
| **IE-4** | El usuario genera un informe en PDF en **menos de 3 clics**. |

### Resumen

| ID | Historia | Módulo | Prioridad | Outcome / indicador |
|---|---|---|---|---|
| HU-01 | Registrarme | Autenticación | Alta | Base |
| HU-02 | Iniciar y cerrar sesión | Autenticación | Alta | Base |
| HU-03 | Proteger mis datos | Autenticación | Alta | Base |
| HU-04 | Registrar una mascota | Mascotas | Alta | Resultado 1 |
| HU-05 | Ver mis mascotas | Mascotas | Alta | Resultado 1 |
| HU-06 | Editar una mascota | Mascotas | Media | Resultado 1 |
| HU-07 | Eliminar una mascota | Mascotas | Media | Resultado 1 |
| HU-08 | Registrar una vacuna aplicada | Vacunas | Alta | Resultado 2 · IE-1 |
| HU-09 | Ver el historial de vacunas | Vacunas | Alta | Resultado 2 |
| HU-10 | Editar o eliminar una vacuna | Vacunas | Media | Resultado 2 · IE-2 |
| HU-11 | Próxima fecha automática | Próxima fecha / estado | Alta | Resultado 3 · IE-2 |
| HU-12 | Ver el estado de cada vacuna | Próxima fecha / estado | Alta | Resultado 4 · IE-3 |
| HU-13 | Ver el esquema recomendado | Esquema | Alta | Resultados 3 y 5 |
| HU-14 | Porcentaje de cumplimiento | Esquema | Media | Resultado 5 |
| HU-15 | Alertas en pantalla | Calendario / alertas | Alta | Resultado 4 · IE-3 |
| HU-16 | Calendario de próximas dosis | Calendario / alertas | Media | Resultados 3 y 4 |
| HU-17 | Dashboard resumen | Reportes | Alta | Resultado 5 |
| HU-18 | Próximas vacunas en 30/60/90 días | Reportes | Alta | Resultado 5 |
| HU-19 | Vacunas vencidas con días de atraso | Reportes | Alta | Resultado 5 |
| HU-20 | Gasto en vacunas | Reportes | Media | Resultado 5 |
| HU-21 | Vacunas por veterinaria | Reportes | Baja | Resultado 5 |
| HU-22 | Filtrar reportes | Reportes | Media | Resultado 5 |
| HU-23 | Descargar el carnet / informe en PDF | PDF | Alta | Resultado 6 · IE-4 |

---

## 1. Autenticación

### HU-01 · Registrarme
**Como** dueño de mascotas **quiero** crear una cuenta **para** guardar la información de mis mascotas de forma privada.

- **Escenario 1 – Registro exitoso**
  **Dado** que estoy en la página de registro
  **Cuando** ingreso un correo válido y una contraseña (o uso Google) y verifico mi correo
  **Entonces** se crea mi cuenta y soy redirigido al dashboard.
- **Escenario 2 – Correo ya registrado**
  **Dado** que ya existe una cuenta con mi correo
  **Cuando** intento registrarme de nuevo
  **Entonces** veo un mensaje en español que me invita a iniciar sesión.

### HU-02 · Iniciar y cerrar sesión
**Como** dueño **quiero** iniciar y cerrar sesión **para** acceder a mis datos desde cualquier dispositivo.

- **Escenario 1 – Inicio de sesión**
  **Dado** que tengo una cuenta
  **Cuando** ingreso mis credenciales correctas
  **Entonces** accedo al dashboard con mis mascotas.
- **Escenario 2 – Credenciales incorrectas**
  **Dado** que estoy en la página de inicio de sesión
  **Cuando** ingreso una contraseña incorrecta
  **Entonces** veo un mensaje de error y no accedo.
- **Escenario 3 – Cerrar sesión**
  **Dado** que tengo una sesión abierta
  **Cuando** pulso "Cerrar sesión" en el menú de usuario
  **Entonces** vuelvo a la página de inicio y ya no puedo ver páginas privadas.

### HU-03 · Proteger mis datos
**Como** dueño **quiero** que nadie más vea mis mascotas ni sus vacunas **para** mantener mi información privada.

- **Escenario 1 – Ruta privada sin sesión**
  **Dado** que no he iniciado sesión
  **Cuando** intento abrir `/dashboard`, `/mascotas`, `/calendario` o `/reportes`
  **Entonces** soy redirigido a la página de inicio de sesión.
- **Escenario 2 – Datos de otro usuario**
  **Dado** que conozco el identificador de una mascota de otro usuario
  **Cuando** intento abrirla, editarla o borrarla
  **Entonces** la app responde como si no existiera y no muestra ni modifica nada.

---

## 2. Mascotas

### HU-04 · Registrar una mascota
**Como** dueño **quiero** registrar a mi mascota **para** llevar su control de vacunas.

- **Escenario 1 – Datos válidos**
  **Dado** que estoy en "Nueva mascota"
  **Cuando** ingreso nombre, especie (perro o gato), fecha de nacimiento y, opcionalmente, raza, peso y foto, y guardo
  **Entonces** la mascota aparece en mi lista y veo su ficha.
- **Escenario 2 – Datos inválidos**
  **Dado** que estoy en el formulario
  **Cuando** dejo el nombre vacío, pongo una fecha de nacimiento futura o un peso fuera de rango (0–200 kg)
  **Entonces** veo un mensaje de error junto al campo y no se guarda nada.
- **Escenario 3 – Foto no permitida**
  **Dado** que adjunto una foto
  **Cuando** el archivo pesa más de 2 MB o no es JPG, PNG o WEBP
  **Entonces** veo un error y la mascota no se guarda con esa foto.

### HU-05 · Ver mis mascotas
**Como** dueño **quiero** ver la lista de mis mascotas **para** acceder rápido a cada una.

- **Escenario 1 – Con mascotas**
  **Dado** que tengo mascotas registradas
  **Cuando** abro "Mascotas"
  **Entonces** veo cada una con su foto (o un ícono), nombre, especie y edad, y solo las mías.
- **Escenario 2 – Sin mascotas**
  **Dado** que aún no registro ninguna
  **Cuando** abro "Mascotas"
  **Entonces** veo un mensaje vacío con un botón para registrar la primera.

### HU-06 · Editar una mascota
**Como** dueño **quiero** corregir los datos de mi mascota **para** mantenerlos actualizados.

- **Escenario 1 – Edición exitosa**
  **Dado** que estoy en la ficha de mi mascota
  **Cuando** cambio su peso o su foto y guardo
  **Entonces** veo los datos actualizados.
- **Escenario 2 – Cambio de fecha de nacimiento**
  **Dado** que corrijo la fecha de nacimiento
  **Cuando** guardo
  **Entonces** el esquema recomendado se recalcula con la nueva edad.

### HU-07 · Eliminar una mascota
**Como** dueño **quiero** eliminar una mascota **para** no ver registros que ya no necesito.

- **Escenario 1 – Confirmación**
  **Dado** que estoy en la ficha de mi mascota
  **Cuando** pulso "Eliminar"
  **Entonces** se me pide confirmación indicando que también se borrarán sus vacunas.
- **Escenario 2 – Eliminación**
  **Dado** que confirmo la eliminación
  **Cuando** termina la operación
  **Entonces** la mascota, sus vacunas y su foto desaparecen y dejan de contar en alertas y reportes.

---

## 3. Vacunas

### HU-08 · Registrar una vacuna aplicada
**Como** dueño **quiero** registrar una vacuna aplicada en pocos pasos **para** tener el historial al día. *(IE-1)*

- **Escenario 1 – Registro rápido**
  **Dado** que estoy en la ficha de mi mascota
  **Cuando** pulso "Registrar vacuna", elijo la vacuna de una lista (solo las de su especie), indico la fecha y guardo
  **Entonces** la vacuna aparece en el historial con su próxima fecha, todo en menos de 1 minuto.
- **Escenario 2 – Datos opcionales**
  **Dado** que estoy en el formulario
  **Cuando** agrego veterinario/clínica, lote, costo y observaciones
  **Entonces** se guardan y se muestran en el historial y en los reportes.
- **Escenario 3 – Validación**
  **Dado** que estoy en el formulario
  **Cuando** pongo una fecha futura, un costo negativo o una vacuna de otra especie
  **Entonces** veo el error correspondiente y no se guarda.
- **Escenario 4 – Sin campo de próxima fecha**
  **Dado** que estoy en el formulario
  **Cuando** lo reviso
  **Entonces** no existe un campo para escribir la próxima fecha: la calcula la app.

### HU-09 · Ver el historial de vacunas
**Como** dueño **quiero** ver todas las vacunas de mi mascota **para** saber qué se le ha aplicado y cuándo.

- **Escenario 1**
  **Dado** que mi mascota tiene vacunas registradas
  **Cuando** abro su ficha
  **Entonces** veo una lista ordenada de la más reciente a la más antigua con vacuna, fecha, número de dosis, veterinario, próxima fecha y estado.

### HU-10 · Editar o eliminar una vacuna
**Como** dueño **quiero** corregir o borrar un registro de vacuna **para** que el historial sea exacto.

- **Escenario 1 – Corregir la fecha**
  **Dado** que registré una dosis con fecha equivocada
  **Cuando** corrijo la fecha y guardo
  **Entonces** se recalculan las próximas fechas de **todas** las dosis de esa vacuna para esa mascota.
- **Escenario 2 – Eliminar una dosis**
  **Dado** que elimino una dosis de una serie
  **Cuando** confirmo
  **Entonces** las dosis restantes se renumeran y sus próximas fechas se recalculan.

---

## 4. Próxima fecha y estado

### HU-11 · Próxima fecha automática
**Como** dueño **quiero** que la app calcule la próxima dosis **para** no tener que hacer cuentas. *(IE-2)*

- **Escenario 1 – Serie inicial**
  **Dado** que la vacuna DHPP requiere 3 dosis iniciales cada 3 semanas
  **Cuando** registro la 1.ª dosis el 2026-01-05
  **Entonces** la próxima fecha es 2026-01-26.
- **Escenario 2 – Refuerzo**
  **Dado** que mi perro ya tiene las 3 dosis iniciales de DHPP
  **Cuando** se registra la 3.ª dosis el 2026-02-16
  **Entonces** la próxima fecha es 2027-02-16 (refuerzo de 12 meses).
- **Escenario 3 – Vacuna de una sola dosis**
  **Dado** que la antirrábica tiene 1 dosis inicial y refuerzo anual
  **Cuando** la registro el 2026-03-10
  **Entonces** la próxima fecha es 2027-03-10.
- **Escenario 4 – Fin de mes**
  **Dado** que una vacuna con refuerzo de 1 mes se aplica el 31 de enero
  **Cuando** se calcula la próxima fecha
  **Entonces** es el último día de febrero.
- **Escenario 5 – 100 % automático**
  **Dado** cualquier vacuna registrada o editada
  **Cuando** se guarda
  **Entonces** su próxima fecha la calcula el servidor; el usuario nunca la escribe.

### HU-12 · Ver el estado de cada vacuna
**Como** dueño **quiero** ver con colores si una vacuna está al día, próxima o vencida **para** saber de un vistazo qué hacer. *(IE-3)*

- **Escenario 1 – Al día (verde)**
  **Dado** que faltan más de 15 días para la próxima fecha
  **Cuando** veo la vacuna
  **Entonces** aparece "Al día" en verde.
- **Escenario 2 – Próxima (amarillo)**
  **Dado** que faltan entre 0 y 15 días
  **Cuando** veo la vacuna
  **Entonces** aparece "Próxima" en amarillo con los días que faltan.
- **Escenario 3 – Vencida (rojo)**
  **Dado** que la próxima fecha ya pasó
  **Cuando** veo la vacuna
  **Entonces** aparece "Vencida" en rojo con los días de atraso.
- **Escenario 4 – Dosis reemplazadas**
  **Dado** que una vacuna tiene varias dosis
  **Cuando** se calcula el estado
  **Entonces** solo cuenta la última dosis; las anteriores no generan alertas.

---

## 5. Esquema recomendado y faltantes

### HU-13 · Ver el esquema recomendado
**Como** dueño **quiero** saber qué vacunas le faltan a mi mascota según su especie y edad **para** completarlas a tiempo.

- **Escenario 1 – Clasificación**
  **Dado** que abro el esquema de mi mascota
  **Cuando** se muestra
  **Entonces** veo cada vacuna del catálogo de su especie en una categoría: aplicada, faltante, opcional o pendiente por edad, con obligatorias primero.
- **Escenario 2 – Faltante con motivo**
  **Dado** que una vacuna obligatoria no está completa
  **Cuando** veo el esquema
  **Entonces** se indica el motivo: "sin aplicar", "serie incompleta (n de m dosis)" o "refuerzo vencido".
- **Escenario 3 – Pendiente por edad**
  **Dado** que mi cachorro tiene 7 semanas y la antirrábica requiere 12
  **Cuando** veo el esquema
  **Entonces** la antirrábica aparece como "pendiente por edad" y no cuenta como faltante.
- **Escenario 4 – Información de la vacuna**
  **Dado** que veo una vacuna del esquema
  **Cuando** consulto su detalle
  **Entonces** veo la enfermedad que previene, la descripción y el aviso "Información referencial. Consulte a su médico veterinario."

### HU-14 · Porcentaje de cumplimiento
**Como** dueño **quiero** ver qué porcentaje del esquema tiene al día mi mascota **para** medir su protección.

- **Escenario 1 – Cálculo**
  **Dado** que mi perro adulto tiene DHPP completa y vigente y la antirrábica vencida
  **Cuando** veo su cumplimiento
  **Entonces** es 50 % (1 de 2 obligatorias aplicables).
- **Escenario 2 – Sin vacunas aplicables por edad**
  **Dado** que mi mascota es demasiado joven para cualquier obligatoria
  **Cuando** veo su cumplimiento
  **Entonces** es 100 %.
- **Escenario 3 – Opcionales**
  **Dado** que no he aplicado vacunas opcionales
  **Cuando** veo el cumplimiento
  **Entonces** no se ve afectado.

---

## 6. Calendario y alertas

### HU-15 · Alertas en pantalla
**Como** dueño **quiero** ver alertas de vacunas próximas y vencidas al entrar **para** no olvidarlas. *(IE-3)*

- **Escenario 1 – Alerta con 15 días**
  **Dado** que la próxima fecha de una vacuna está a 15 días o menos
  **Cuando** entro a la app
  **Entonces** veo una alerta con la mascota, la vacuna y los días que faltan.
- **Escenario 2 – Alerta de vencida**
  **Dado** que una vacuna está vencida
  **Cuando** entro a la app
  **Entonces** la alerta se muestra en rojo con los días de atraso, antes que las próximas.
- **Escenario 3 – Sin alertas**
  **Dado** que todas mis vacunas están al día
  **Cuando** entro a la app
  **Entonces** no veo alertas (o veo un mensaje "Todo al día").
- **Escenario 4 – Alerta resuelta**
  **Dado** que tenía una alerta de una vacuna
  **Cuando** registro la nueva dosis
  **Entonces** la alerta desaparece.

### HU-16 · Calendario de próximas dosis
**Como** dueño **quiero** ver un calendario con las próximas dosis de todas mis mascotas **para** planificar las visitas al veterinario.

- **Escenario 1**
  **Dado** que tengo vacunas con próximas fechas
  **Cuando** abro "Calendario"
  **Entonces** veo cada próxima dosis en su fecha, con el nombre de la mascota y el color de su estado.
- **Escenario 2 – Navegación**
  **Dado** que estoy en el calendario
  **Cuando** avanzo o retrocedo de mes
  **Entonces** veo las dosis de ese mes.

---

## 7. Reportes y dashboard

### HU-17 · Dashboard resumen
**Como** dueño **quiero** un resumen general al entrar **para** entender la situación de todas mis mascotas.

- **Escenario 1**
  **Dado** que tengo mascotas y vacunas
  **Cuando** abro el dashboard
  **Entonces** veo el total de mascotas, vacunas aplicadas, al día, próximas, vencidas y gasto total, con gráficos.
- **Escenario 2 – Usuario nuevo**
  **Dado** que no tengo datos
  **Cuando** abro el dashboard
  **Entonces** veo los indicadores en cero y un acceso para registrar mi primera mascota.

### HU-18 · Próximas vacunas en 30/60/90 días
**Como** dueño **quiero** ver qué vacunas tocan pronto **para** organizarme.

- **Escenario 1**
  **Dado** que estoy en Reportes → Próximas
  **Cuando** elijo 30, 60 o 90 días
  **Entonces** veo las vacunas cuya próxima fecha cae entre hoy y ese plazo, de todas mis mascotas, ordenadas por fecha.

### HU-19 · Vacunas vencidas con días de atraso
**Como** dueño **quiero** ver las vacunas vencidas **para** ponerme al día cuanto antes.

- **Escenario 1**
  **Dado** que tengo vacunas vencidas
  **Cuando** abro Reportes → Vencidas
  **Entonces** veo cada una con los días de atraso, las más atrasadas primero.

### HU-20 · Gasto en vacunas
**Como** dueño **quiero** saber cuánto he gastado en vacunas **para** controlar mi presupuesto.

- **Escenario 1**
  **Dado** que registré costos
  **Cuando** abro Reportes → Gastos
  **Entonces** veo el total por mascota, por mes y por año, con gráficos.
- **Escenario 2 – Sin costo**
  **Dado** que algunas vacunas no tienen costo
  **Cuando** se calcula el gasto
  **Entonces** se ignoran sin causar errores.

### HU-21 · Vacunas por veterinaria
**Como** dueño **quiero** ver dónde se ha vacunado cada mascota **para** recordar las clínicas usadas.

- **Escenario 1**
  **Dado** que registré veterinarios
  **Cuando** abro el reporte por veterinaria
  **Entonces** veo la cantidad de vacunas por clínica, y las que no tienen veterinario aparecen como "Sin especificar".

### HU-22 · Filtrar reportes
**Como** dueño **quiero** filtrar los reportes **para** analizar una mascota, una vacuna o un periodo concreto.

- **Escenario 1**
  **Dado** que estoy en Reportes
  **Cuando** filtro por mascota, por tipo de vacuna y/o por rango de fechas
  **Entonces** los listados y gráficos solo consideran las aplicaciones que cumplen todos los filtros (fechas inclusivas).
- **Escenario 2 – Sin resultados**
  **Dado** que ningún registro cumple los filtros
  **Cuando** aplico el filtro
  **Entonces** veo un mensaje "Sin resultados" en lugar de gráficos vacíos.

---

## 8. Exportación PDF

### HU-23 · Descargar el carnet / informe en PDF
**Como** dueño **quiero** descargar el carnet de vacunación de mi mascota en PDF **para** presentarlo en la veterinaria, una guardería o un viaje. *(IE-4)*

- **Escenario 1 – Menos de 3 clics**
  **Dado** que estoy en la ficha de mi mascota (o en Reportes)
  **Cuando** pulso "Descargar PDF"
  **Entonces** se descarga el PDF en 1–2 clics.
- **Escenario 2 – Contenido**
  **Dado** que abro el PDF
  **Cuando** lo reviso
  **Entonces** contiene los datos de la mascota, el historial de vacunas (vacuna, fecha, veterinario, lote, próxima fecha y estado), la fecha de emisión y el aviso "Información referencial. Consulte a su médico veterinario."
- **Escenario 3 – Privacidad**
  **Dado** que intento descargar el PDF de una mascota que no es mía
  **Cuando** hago la petición
  **Entonces** no se genera el documento.
