# Manual de usuario · VacuPet

> ⚕️ **Información referencial. Consulte a su médico veterinario.**
> VacuPet te ayuda a organizarte, pero no reemplaza la opinión de un profesional. El catálogo de vacunas
> y sus intervalos se basan en esquemas generales; tu veterinario puede indicar algo distinto para tu mascota.

## ¿Qué es VacuPet?

VacuPet es una aplicación web para llevar el **control de las vacunas de tus perros y gatos**. Registras
cada dosis que le aplican a tu mascota y la app:

- calcula **sola** la fecha de la próxima dosis,
- te avisa con **15 días de anticipación** cuando se acerca una vacuna y te marca en rojo lo vencido,
- te muestra qué vacunas esenciales le faltan según su especie y edad,
- y te deja descargar el **carnet de vacunación en PDF** para la veterinaria, una guardería o un viaje.

Está pensada para **dueños de una o varias mascotas** que quieren tener todo el historial en un solo
lugar, sin carnets de papel que se pierden.

### Lo que necesitas

| Requisito | Detalle |
|---|---|
| Un navegador actualizado | Chrome, Edge, Firefox o Safari. |
| Conexión a internet | La información se guarda en la nube, no en tu equipo. |
| Un correo electrónico (o cuenta de Google, Apple o Microsoft) | Para crear tu cuenta. |
| Dirección de la app | **https://vacupet.vercel.app** |

No hay que instalar nada. Funciona en computadora, tableta y **celular** (ver
[Uso en el celular](#13-uso-en-el-celular)).

### Metas de la app

- Registrar una vacuna en **menos de 1 minuto**.
- Recibir las alertas de vacunas próximas **15 días antes**.
- Descargar un PDF en **menos de 3 clics**.

---

## Índice

1. [Crear cuenta e iniciar sesión](#1-crear-cuenta-e-iniciar-sesión)
2. [El panel (dashboard)](#2-el-panel-dashboard)
3. [Registrar y editar una mascota](#3-registrar-y-editar-una-mascota)
4. [Ficha de la mascota e historial](#4-ficha-de-la-mascota-e-historial)
5. [Registrar una vacuna](#5-registrar-una-vacuna)
6. [Qué significan los colores (estados)](#6-qué-significan-los-colores-estados)
7. [El aviso de alertas (banner)](#7-el-aviso-de-alertas-banner)
8. [Esquema recomendado](#8-esquema-recomendado)
9. [Calendario](#9-calendario)
10. [Reportes](#10-reportes)
11. [Carnet PDF de la mascota](#11-carnet-pdf-de-la-mascota)
12. [Eliminar registros](#12-eliminar-registros)
13. [Uso en el celular](#13-uso-en-el-celular)
14. [Preguntas frecuentes](#14-preguntas-frecuentes)

> Las capturas de este manual se tomaron con **datos de prueba** (las mascotas "Michi" y "Nono").

---

## 1. Crear cuenta e iniciar sesión

![Página de inicio de VacuPet con los botones "Crear cuenta gratis" e "Iniciar sesión" y seis tarjetas que resumen las funciones](img/manual-inicio.png)

Al abrir **https://vacupet.vercel.app** verás la página de bienvenida con un resumen de lo que hace la app.

### Crear una cuenta

1. Pulsa **Crear cuenta gratis**.
2. Elige cómo registrarte:
   - con un botón de **Apple**, **Google** o **Microsoft**, o
   - escribiendo tu **correo electrónico** y una contraseña.
3. Si usaste tu correo, recibirás un **código de verificación** en tu bandeja de entrada. Escríbelo en la
   pantalla para confirmar que el correo es tuyo (revisa también la carpeta de spam).
4. Listo: entrarás directamente a tu **Panel**.

Si tu correo ya está registrado, la app te invitará a iniciar sesión en lugar de crear otra cuenta.

### Iniciar sesión

![Ventana "Entrar para continuar a VacuPet" con botones de Apple, Google y Microsoft, campo de correo, botón Continuar y la etiqueta naranja "Development mode" al pie](img/manual-login.png)

1. Pulsa **Iniciar sesión**.
2. Usa el mismo método con el que te registraste (botón social o tu correo).
3. Pulsa **Continuar** y sigue los pasos (contraseña o código).

> ℹ️ **¿Qué es "Development mode"?** Al pie de la ventana de inicio verás la etiqueta naranja
> *Development mode* y el texto *Secured by Clerk*. Clerk es el servicio que protege tu cuenta y tu
> contraseña. La etiqueta solo indica que el proyecto usa la versión de pruebas de Clerk (es un proyecto
> académico); **puedes usar la app con normalidad**.

### Cerrar sesión

Pulsa el **círculo de tu usuario** (arriba a la derecha) y elige **Cerrar sesión**. Desde ese mismo menú
puedes administrar tu cuenta.

> 🔒 **Tu información es privada.** Solo tú ves tus mascotas y sus vacunas. Si alguien intenta abrir una
> página interna sin haber iniciado sesión, la app lo envía a la pantalla de inicio de sesión.

---

## 2. El panel (dashboard)

Es lo primero que ves al entrar. Resume la situación de **todas** tus mascotas. Para volver a él, pulsa
**Panel** en el menú.

![Panel de VacuPet con saludo "Hola, Prueba", seis indicadores (2 mascotas, 6 vacunas aplicadas, 2 al día, 1 próxima, 1 vencida, gasto total B/. 108.50), gráfico de dona del estado de las vacunas, lista de próximas dosis, gráfico de gasto por mes y gráfico de cumplimiento por mascota](img/captura-dashboard.png)

### Indicadores (tarjetas de arriba)

| Indicador | Qué significa |
|---|---|
| **Mascotas** | Cuántas mascotas tienes registradas. |
| **Vacunas aplicadas** | Total de dosis registradas (todas, incluidas las antiguas). |
| **Al día** 🟢 | Vacunas cuya próxima dosis está a más de 15 días. |
| **Próximas (15 días)** 🟡 | Vacunas que tocan en los próximos 15 días o hoy. |
| **Vencidas** 🔴 | Vacunas cuya próxima dosis ya pasó. |
| **Gasto total** | Suma de los costos que registraste (en balboas, B/.). |

Los indicadores Al día / Próximas / Vencidas cuentan solo la **última dosis de cada vacuna** de cada
mascota; las dosis anteriores ya fueron "reemplazadas" por la más reciente.

### Gráficos y listas

- **Estado de las vacunas:** una dona con los colores verde (al día), amarillo (próximas) y rojo
  (vencidas). En el centro aparece el total de vacunas consideradas.
- **Próximas dosis (30 días):** las vacunas que tocan en el próximo mes, con la fecha, cuántos días faltan
  y su estado. **Toca el nombre de la mascota** para abrir su ficha.
- **Gasto por mes:** barras con lo gastado en los últimos 12 meses (solo vacunas con costo registrado).
- **Cumplimiento por mascota:** qué porcentaje del esquema esencial tiene al día cada mascota
  (ver [Esquema recomendado](#8-esquema-recomendado)).

El botón **Ver reportes** te lleva a los informes detallados.

Si aún no tienes mascotas, el panel muestra los indicadores en cero y un botón para registrar la primera.

---

## 3. Registrar y editar una mascota

### Ver tus mascotas

Pulsa **Mascotas** en el menú. Verás una tarjeta por mascota con su foto (o un ícono 🐶/🐱), nombre,
especie, raza, edad y, si aplica, una etiqueta con sus vacunas **próximas** o **vencidas**.

![Pantalla "Mis mascotas" con dos tarjetas: Michi (gato siamés, 3 años 8 meses, etiqueta amarilla "1 próxima") y Nono (perro mestizo, 6 meses, etiqueta roja "1 vencida"), y el botón verde "+ Nueva mascota"](img/captura-mascotas.png)

### Registrar una mascota nueva

1. En **Mascotas**, pulsa **+ Nueva mascota**.
2. Completa el formulario:

![Formulario "Nueva mascota" con los campos Nombre, Especie (Perro o Gato), Fecha de nacimiento, Raza (opcional), Peso en kg (opcional, ejemplo 4,5) y Foto (opcional, JPG, PNG o WEBP de hasta 2 MB)](img/manual-nueva-mascota.png)

| Campo | ¿Obligatorio? | Notas |
|---|---|---|
| **Nombre** | Sí | El nombre de tu mascota. |
| **Especie** | Sí | **Perro** o **Gato**. Define qué vacunas se le pueden registrar. |
| **Fecha de nacimiento** | Sí | No puede ser una fecha futura. Si no la sabes exacta, pon una aproximada: se usa para calcular la edad y el esquema de vacunas. |
| **Raza** | No | Por ejemplo "Mestizo" o "Siamés". |
| **Peso (kg)** | No | Puedes escribirlo con **coma o punto** (`4,5` o `4.5`). Debe estar entre 0 y 200 kg. |
| **Foto** | No | Formatos **JPG, PNG o WEBP** de **hasta 2 MB**. Verás una vista previa antes de guardar. |

3. Pulsa **Registrar mascota**. Se abrirá su ficha.

Si algo no es válido (nombre vacío, fecha futura, peso fuera de rango, foto muy pesada o de otro formato),
verás un mensaje en rojo junto al campo y no se guardará nada. Lo que ya escribiste se conserva; solo la
foto habrá que volver a elegirla.

### Editar una mascota

1. Abre la ficha de la mascota y pulsa **Editar**.
2. Cambia lo que necesites y pulsa **Guardar cambios**.
   - Para cambiar la foto, elige otra; para quitarla, marca **Quitar la foto actual**.
   - Si corriges la **fecha de nacimiento**, el esquema recomendado se recalcula con la nueva edad.
   - La **especie no se puede cambiar** si la mascota ya tiene vacunas registradas (para no mezclar
     vacunas de perro y de gato).

---

## 4. Ficha de la mascota e historial

Toca una mascota en **Mascotas** para abrir su ficha.

![Ficha de Nono: foto, especie perro mestizo, edad 6 meses, nacimiento 01/06/2026, peso 8.5 kg, aviso "1 vacuna vencida", botones de acción y la tabla "Historial de vacunas" con cinco registros](img/manual-ficha-mascota.png)

### Parte superior

Foto, nombre, especie y raza, **edad** (calculada sola), fecha de nacimiento y peso. Si tiene vacunas
vencidas o próximas, aparece un recuadro de aviso (rojo si hay vencidas, amarillo si solo hay próximas).

### Botones de acción

| Botón | Qué hace |
|---|---|
| **+ Registrar vacuna** | Abre el formulario para registrar una dosis ([sección 5](#5-registrar-una-vacuna)). |
| **Esquema recomendado** | Muestra qué vacunas tiene y cuáles le faltan ([sección 8](#8-esquema-recomendado)). |
| **Descargar carnet PDF** | Descarga su carnet de vacunación ([sección 11](#11-carnet-pdf-de-la-mascota)). |
| **Editar** | Modifica los datos de la mascota. |
| **Eliminar mascota** | La borra junto con sus vacunas ([sección 12](#12-eliminar-registros)). |

### Historial de vacunas

Lista todas las dosis de la **más reciente a la más antigua**. Cada fila muestra:

- **Aplicación:** fecha en que se puso la vacuna.
- **Vacuna** y, debajo, el **número de dosis** (Dosis 1, Dosis 2, Dosis 3…). La app las numera sola
  según el orden de las fechas.
- **Veterinario, lote y costo** (si los registraste; si no, aparece "—").
- **Próxima:** la fecha calculada para la siguiente dosis.
- **Estado:** 🟢 *Al día*, 🟡 *Próxima* (con los días que faltan) o 🔴 *Vencida* (con los días de atraso).
- **Editar** / **Eliminar** de cada registro.

**¿Qué es "Reemplazada"?** Cuando una vacuna tiene varias dosis, solo la **última** cuenta para el estado
y las alertas. Las anteriores aparecen en gris con la etiqueta **Reemplazada**: siguen en el historial,
pero ya no generan avisos. En la captura, las dosis 1 y 2 de *Polivalente DHPP* están reemplazadas por la
dosis 3.

---

## 5. Registrar una vacuna

Es la tarea más frecuente y está pensada para hacerse en **menos de 1 minuto**.

1. Abre la ficha de la mascota y pulsa **+ Registrar vacuna**.
2. En **Vacuna**, elige una de la lista. Solo aparecen las vacunas de **su especie** (de perro o de
   gato), agrupadas en **Esenciales** y **Opcionales**.
3. En **Fecha de aplicación**, ya viene puesta la fecha de **hoy**. Cámbiala si la vacuna se aplicó otro
   día (no se permiten fechas futuras ni anteriores al nacimiento).
4. Pulsa **Registrar vacuna**. ¡Listo!

![Formulario "Registrar vacuna de Michi" con la lista "Elige una vacuna…", la fecha de aplicación con la fecha de hoy y la sección plegada "Datos opcionales (veterinario, lote, costo, notas)"](img/manual-registrar-vacuna.png)

Al elegir la vacuna aparece un recuadro verde con **qué enfermedad previene**, su **esquema** y una
vista previa, por ejemplo: *"Será la dosis 2. Próxima fecha estimada: … (la calcula la app al guardar)"*.

### Datos opcionales

Pulsa **Datos opcionales** para desplegar:

- **Veterinario o clínica**
- **Lote** (el número que viene en la etiqueta de la vacuna)
- **Costo (B/.)**, con coma o punto (ej. `25,50`). Se usa en los reportes de gastos.
- **Observaciones** (notas libres)

No son necesarios, pero te ayudan en los reportes y en el carnet PDF.

> 💡 **Atajo:** desde el [Esquema recomendado](#8-esquema-recomendado), el botón **Registrar** de cada
> vacuna abre este formulario con la vacuna **ya elegida**: solo confirmas la fecha y guardas.

### La próxima fecha se calcula sola

**No hay ningún campo para escribir la próxima fecha**: la app la calcula al guardar, según el tipo de
vacuna y cuántas dosis lleva tu mascota. Hay dos momentos:

- **Serie inicial:** las primeras dosis que necesita la mascota (por ejemplo, de cachorro), separadas por
  pocas semanas.
- **Refuerzo:** una vez completada la serie, la vacuna se repite cada cierto tiempo (normalmente cada
  12 meses).

**Ejemplo con la Polivalente DHPP de un perro** (serie inicial de 3 dosis cada 3 semanas, luego refuerzo
cada 12 meses):

| Registras | Es la… | Próxima fecha calculada |
|---|---|---|
| 05/01/2026 | Dosis 1 (serie inicial) | 26/01/2026 (+3 semanas) |
| 26/01/2026 | Dosis 2 (serie inicial) | 16/02/2026 (+3 semanas) |
| 16/02/2026 | Dosis 3 (serie completa) | 16/02/2027 (refuerzo, +12 meses) |

Una vacuna de **una sola dosis**, como la Antirrábica, pasa directo al refuerzo: si la registras el
10/03/2026, la próxima será el 10/03/2027.

### Editar una vacuna

En el historial pulsa **Editar** en la fila, corrige y pulsa **Guardar cambios**. Si cambias la fecha, la
app **recalcula las próximas fechas de todas las dosis** de esa vacuna para esa mascota.

---

## 6. Qué significan los colores (estados)

Cada vacuna (su última dosis) tiene uno de estos estados:

| Estado | Color | Cuándo aparece | Qué hacer |
|---|---|---|---|
| **Al día** | 🟢 Verde | Faltan **más de 15 días** para la próxima dosis. | Nada por ahora. |
| **Próxima** | 🟡 Amarillo | Faltan **15 días o menos** (incluido hoy). Se muestra "Faltan *n* días". | Agenda la cita con tu veterinario. |
| **Vencida** | 🔴 Rojo | La próxima fecha **ya pasó**. Se muestra "*n* días de atraso". | Consulta a tu veterinario lo antes posible. |
| **Reemplazada** | Gris | Es una dosis antigua; ya hay una más reciente de la misma vacuna. | Nada: solo queda como historial. |

---

## 7. El aviso de alertas (banner)

En la parte superior de **todas** las pantallas aparece una franja con el resumen de alertas:

- 🔴 **Franja roja:** hay al menos una vacuna vencida, por ejemplo *"⚠️ 1 vacuna vencida y 1 próxima (en
  15 días o menos)."*
- 🟡 **Franja amarilla:** no hay vencidas, pero sí vacunas que tocan en 15 días o menos.
- 🟢 **Franja verde:** *"✅ Todo al día: no hay vacunas vencidas ni próximas en los siguientes 15 días."*

Pulsa **Ver alertas en el calendario →** para ver el detalle de cada alerta. Cuando registras la nueva
dosis de una vacuna, su alerta desaparece sola.

(Si todavía no has registrado ninguna vacuna, la franja no aparece.)

---

## 8. Esquema recomendado

Desde la ficha de la mascota pulsa **Esquema recomendado**. Compara lo que ya le aplicaste con el catálogo
de vacunas de su especie, teniendo en cuenta su **edad**.

![Esquema recomendado de Michi (gato, 3 años 8 meses): cumplimiento de vacunas esenciales 50 %, sección Faltantes con "Triple felina FVRCP – Sin aplicar" y botón Registrar, sección Aplicadas con "Antirrábica felina – Próxima", y sección Opcionales con Clamidiosis felina y Leucemia felina](img/manual-esquema-gato.png)

### Partes de la pantalla

- **Cumplimiento de vacunas esenciales (%):** qué porcentaje de las vacunas **esenciales que ya le
  corresponden por edad** está completo y vigente. La barra es verde si está al 100 %. Las opcionales
  **no** afectan el porcentaje. Si la mascota es tan joven que aún no le toca ninguna esencial, el
  cumplimiento es 100 %.
- **Faltantes:** vacunas esenciales que conviene aplicar, con su **motivo**:
  - *Sin aplicar*: nunca se registró.
  - *Serie incompleta (1 de 3 dosis)*: faltan dosis de la serie inicial.
  - *Refuerzo vencido*: la serie estaba completa, pero el refuerzo ya pasó de fecha.
- **Aplicadas:** vacunas con la serie completa y vigente, con el número de dosis registradas, la última
  dosis y la próxima fecha.
- **Opcionales:** vacunas que dependen del estilo de vida de tu mascota (por ejemplo, si va a guarderías o
  sale al campo). Consulta a tu veterinario si las necesita.
- **Pendientes por edad:** vacunas que todavía no le tocan porque es muy joven; se indica *"Desde la semana
  12 (faltan 5 semanas)"*. No cuentan como faltantes.

Cada vacuna tiene un botón **Registrar** (abre el formulario con la vacuna ya elegida) y una **Ficha
informativa** desplegable con: qué enfermedad previene, descripción, edad mínima, dosis iniciales e
intervalos.

![Esquema recomendado de Nono (perro, 6 meses): cumplimiento 100 %, Aplicadas Antirrábica y Polivalente DHPP al día, y cuatro opcionales; Leptospirosis aparece vencida con 1 de 2 dosis](img/captura-esquema.png)

---

## 9. Calendario

Pulsa **Calendario** en el menú para ver las próximas dosis de **todas** tus mascotas mes a mes.

![Calendario de diciembre de 2026 con el día 9 marcado como hoy, una dosis "Michi · Antirrábica felina" en amarillo el día 15, leyenda de colores, la lista "Dosis de diciembre 2026" y la sección Alertas con una vencida y una próxima](img/captura-calendario.png)

- Cada dosis aparece en su fecha con el nombre de la mascota y la vacuna, del **color de su estado**.
  Pulsa sobre ella para abrir la ficha de la mascota.
- El día de **hoy** está marcado con un círculo verde.
- Usa **←** y **→** para cambiar de mes y **Hoy** para volver al mes actual.
- Debajo, **Dosis de *mes*** lista las dosis de ese mes con la fecha y los días que faltan.
- La sección **Alertas** muestra primero las **Vencidas** (con los días de atraso) y luego las
  **Próximas 15 días**.

---

## 10. Reportes

Pulsa **Reportes** en el menú. Hay **7 pestañas**; cada una tiene sus filtros y un botón **Descargar PDF**.

![Reportes, pestaña Historial: filtros Mascota, Vacuna, Aplicada desde y Hasta con botones Aplicar y Limpiar, botón verde "Descargar PDF" y tablas de vacunas agrupadas por mascota](img/manual-reportes-historial.png)

### Las pestañas

| Pestaña | Qué muestra | Filtros disponibles |
|---|---|---|
| **Historial** | Todas las vacunas aplicadas, agrupadas por mascota, con veterinario, lote, costo, próxima dosis y estado. | Mascota, vacuna, fechas |
| **Faltantes** | Vacunas esenciales que le faltan a cada mascota según su especie y edad, con el motivo, y las pendientes por edad. | Mascota, vacuna |
| **Próximas** | Dosis que tocan en los próximos **30, 60 o 90 días**, de todas tus mascotas, ordenadas por fecha. | Mascota, vacuna, periodo |
| **Vencidas** | Vacunas atrasadas con la fecha en que debían aplicarse y los **días de atraso**, las más atrasadas primero. | Mascota, vacuna, fechas |
| **Cumplimiento** | Porcentaje del esquema esencial al día por mascota, con gráfico, promedio y tabla (al día / aplicables / faltantes). | Mascota |
| **Gastos** | Total gastado en vacunas por mascota, por mes y por año, con gráficos. | Mascota, vacuna, fechas |
| **Veterinarias** | Cuántas vacunas se aplicaron en cada veterinaria o clínica y qué mascotas atendió. Las que no tienen veterinario aparecen como *"Sin especificar"*. | Mascota, vacuna, fechas |

![Reportes, pestaña Próximas: filtro de periodo "Próximos 90 días" y tabla con la Antirrábica felina de Michi el 15/12/2026, en 6 días, estado Próxima](img/manual-reportes-proximas.png)

![Reportes, pestaña Cumplimiento: gráfico de barras con Michi al 50 % y Nono al 100 % (promedio 75 %) y tabla con columnas Al día, Aplicables y Faltantes](img/manual-reportes-cumplimiento.png)

![Reportes, pestaña Gastos: total gastado B/. 108.50 con la nota "1 aplicación sin costo registrado no se suman", gráficos de gasto por mes y por mascota y tablas por mascota, mes y año](img/manual-reportes-gastos.png)

### Cómo usar los filtros

1. Elige la **mascota** y/o la **vacuna** (o deja *Todas*).
2. Si la pestaña lo permite, indica **Aplicada desde** y **Hasta** (ambas fechas se incluyen), o el
   **periodo** de 30/60/90 días en *Próximas*.
3. Pulsa **Aplicar**. Debajo de los filtros verás un resumen de lo que está filtrado.
4. Pulsa **Limpiar** para quitar los filtros.

Si ningún registro cumple los filtros, verás el mensaje **"Sin resultados"**.

### Descargar el informe en PDF

1. Entra a **Reportes** y abre la pestaña que quieres (aplica filtros si lo deseas).
2. Pulsa **Descargar PDF**.

El PDF contiene exactamente el informe que estás viendo, **con los mismos filtros**. Son solo **2 clics**
desde cualquier pantalla (Reportes → Descargar PDF).

---

## 11. Carnet PDF de la mascota

Es el documento ideal para llevar a la veterinaria, a una guardería o en un viaje.

1. Abre la ficha de la mascota (**Mascotas** → toca la mascota).
2. Pulsa **Descargar carnet PDF**.

Con **2 clics** desde la lista de mascotas se descarga un archivo llamado `carnet-<nombre>-<fecha>.pdf`
que incluye:

- datos de la mascota (especie, raza, edad, nacimiento, peso),
- el historial completo de vacunas (vacuna, fecha, veterinario, lote, próxima fecha y estado),
- las próximas dosis y el porcentaje de cumplimiento,
- vacunas faltantes y pendientes por edad, y el gasto total,
- la fecha de emisión y el aviso *"Información referencial. Consulte a su médico veterinario."*

---

## 12. Eliminar registros

Toda eliminación pide **confirmación** en una ventana; puedes cancelar o cerrarla con la tecla *Esc*.
**Las eliminaciones no se pueden deshacer.**

### Eliminar una dosis de vacuna

En el historial de la ficha, pulsa **Eliminar** en la fila y confirma. Las demás dosis de esa vacuna **se
renumeran** y sus próximas fechas **se recalculan** automáticamente.

### Eliminar una mascota

En la ficha, pulsa **Eliminar mascota**. La app te pregunta *"¿Eliminar a <nombre>?"* y te avisa que
**también se borrarán todas sus vacunas registradas y su foto**. Al confirmar, la mascota deja de aparecer
en alertas, calendario, panel y reportes.

---

## 13. Uso en el celular

VacuPet se adapta a la pantalla del celular. Solo abre **https://vacupet.vercel.app** en el navegador de
tu teléfono.

| Panel | Mascotas | Calendario |
|---|---|---|
| ![Panel en el celular con el banner de alertas, los indicadores en dos columnas y la barra inferior de navegación](img/manual-movil-dashboard.png) | ![Lista de mascotas en el celular con las tarjetas de Michi y Nono una debajo de otra](img/manual-movil-mascotas.png) | ![Calendario en el celular con un punto amarillo el día 15 y la lista de dosis del mes debajo](img/manual-movil-calendario.png) |

Diferencias con la computadora:

- El menú está en una **barra inferior fija** con cuatro botones: **Panel**, **Mascotas**, **Calendario**
  y **Reportes**. La sección en la que estás aparece resaltada en verde.
- El **historial de vacunas** se muestra en tarjetas en lugar de tabla.
- En el **calendario**, cada dosis se marca con un **punto de color**; el detalle aparece debajo, en
  *Dosis de <mes>*.
- Las tablas de reportes se pueden **deslizar hacia los lados** si no caben en la pantalla.

---

## 14. Preguntas frecuentes

**¿Por qué mi vacuna aparece vencida si la serie todavía no está completa?**
Durante la **serie inicial**, cada dosis tiene una fecha para la siguiente (por ejemplo, 3 semanas
después). Si esa fecha pasa y no registras la dosis siguiente, la vacuna se marca como **vencida**, aunque
la serie no esté completa. Ejemplo: Nono recibió la dosis 1 de Leptospirosis el 01/09/2026; la dosis 2
tocaba el 22/09/2026 y no se registró, por eso aparece vencida ("1 de 2 dosis"). Registra la dosis que
falta (o consulta a tu veterinario) y el estado se actualizará.

**¿Puedo ver las mascotas de otra persona?**
No. Cada cuenta solo ve **sus propias** mascotas y vacunas. Si alguien intenta abrir la ficha de una
mascota que no es suya, la app responde como si no existiera.

**¿La app reemplaza al veterinario?**
No. VacuPet es una herramienta de **organización y recordatorio**. Los esquemas son generales y
referenciales; las decisiones sobre la salud de tu mascota siempre debe tomarlas tu **médico veterinario**.

**¿Qué pasa si borro una mascota?**
Se eliminan la mascota, **todas sus vacunas** y su foto, de forma **permanente**. Dejará de aparecer en
el panel, alertas, calendario y reportes. La app te pide confirmación antes.

**¿Por qué el gasto no incluye algunas vacunas?**
Porque solo se suman las vacunas que tienen un **costo registrado**. Las que no lo tienen se ignoran, y la
pestaña *Gastos* te indica cuántas son (por ejemplo, "1 aplicación(es) sin costo registrado no se suman").
Para incluirlas, edita la vacuna y escribe su costo en *Datos opcionales*.

**¿Puedo escribir yo la fecha de la próxima dosis?**
No. La calcula siempre la app según el tipo de vacuna y el número de dosis, para evitar errores. Si tu
veterinario te indicó otra fecha, anótalo en *Observaciones*.

**Me equivoqué en la fecha de una vacuna, ¿qué hago?**
Pulsa **Editar** en esa fila del historial y corrige la fecha. Las próximas fechas se recalculan solas.

**¿Por qué no puedo cambiar la especie de mi mascota?**
Porque ya tiene vacunas registradas, y las vacunas de perro y de gato son distintas. Si te equivocaste,
elimina esas vacunas primero (o la mascota) y vuelve a registrarla.

**Una vacuna no aparece en la lista al registrarla.**
La lista solo muestra las vacunas de la especie de tu mascota (perro o gato). Las opcionales están al final,
en el grupo *Opcionales*.

**¿Por qué no veo la franja de alertas?**
Aparece en cuanto registras la primera vacuna. Si está verde, significa que todo está al día.

---

> ⚕️ **Información referencial. Consulte a su médico veterinario.**

*VacuPet · Proyecto final de Tópicos Especiales II · Universidad Tecnológica de Panamá · Christian Dutary.*
