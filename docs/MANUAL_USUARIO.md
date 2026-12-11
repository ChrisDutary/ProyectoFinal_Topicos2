# Manual de usuario · VacuPet

> **Información referencial. Consulte a su médico veterinario.**
> VacuPet te ayuda a organizarte, pero no reemplaza la opinión de un profesional. El catálogo de vacunas
> y sus intervalos se basan en esquemas generales; tu veterinario puede indicar algo distinto para tu mascota.

## ¿Qué es VacuPet?

VacuPet reúne en un solo lugar las **vacunas, los cuidados y los recordatorios de tus perros y gatos**.
Registras cada dosis que le aplican a tu mascota y la app:

- calcula **sola** la fecha de la próxima dosis,
- te avisa con **15 días de anticipación** cuando se acerca una vacuna y te marca en rojo lo vencido,
- te muestra qué vacunas esenciales le faltan según su especie y edad,
- te deja descargar el **carnet de vacunación en PDF** para la veterinaria, una guardería o un viaje,
- te enseña paso a paso a **bañarlo, cepillarlo y cortarle las uñas** (guías de *Cuidado*),
- y te acompaña con una **mascota compañera** que te recuerda cuándo comer, pasear o bañarse.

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
[Uso en el celular](#15-uso-en-el-celular)).

### Metas de la app

- Registrar una vacuna en **menos de 1 minuto**.
- Recibir las alertas de vacunas próximas **15 días antes**.
- Descargar un PDF en **menos de 3 clics**.

---

## Índice

1. [Crear cuenta e iniciar sesión](#1-crear-cuenta-e-iniciar-sesión)
2. [Inicio](#2-inicio)
3. [La mascota compañera](#3-la-mascota-compañera)
4. [Registrar y editar una mascota](#4-registrar-y-editar-una-mascota)
   - [El avatar de tu mascota](#el-avatar-de-tu-mascota)
   - [Si la foto no se puede usar](#si-la-foto-no-se-puede-usar)
5. [Ficha de la mascota e historial](#5-ficha-de-la-mascota-e-historial)
6. [Registrar una vacuna](#6-registrar-una-vacuna)
7. [Qué significan los colores (estados)](#7-qué-significan-los-colores-estados)
8. [El aviso de alertas (banner)](#8-el-aviso-de-alertas-banner)
9. [Esquema recomendado](#9-esquema-recomendado)
10. [Calendario](#10-calendario)
11. [Cuidado (guías de aseo)](#11-cuidado-guías-de-aseo)
12. [Reportes](#12-reportes) (resumen, una tarjeta por mascota, panel de gráficas y PDF)
13. [Carnet PDF de la mascota](#13-carnet-pdf-de-la-mascota)
14. [Eliminar registros](#14-eliminar-registros)
15. [Uso en el celular](#15-uso-en-el-celular)
16. [Preguntas frecuentes](#16-preguntas-frecuentes)

> Las capturas de este manual se tomaron con **datos de prueba** (las mascotas "Michi" y "Nono").

---

## 1. Crear cuenta e iniciar sesión

![Página de bienvenida de VacuPet con el texto "Vacunas, cuidados y recordatorios de tus mascotas en un solo lugar", los botones "Crear cuenta gratis" y "Ya tengo cuenta" y ocho tarjetas con las funciones, entre ellas "Guías de cuidado" y "Tu mascota compañera"](img/manual-inicio.png)

Al abrir **https://vacupet.vercel.app** verás la página de bienvenida con un resumen de lo que hace la app en
ocho tarjetas. Tiene dos botones:

- **Crear cuenta gratis**, si es tu primera vez.
- **Ya tengo cuenta**, si ya te registraste antes.

Si ya habías iniciado sesión, en su lugar verás **Entrar a VacuPet** (te lleva a *Inicio*) y
**Ver a mis mascotas**.

### Crear una cuenta

1. Pulsa **Crear cuenta gratis**.
2. Elige cómo registrarte:
   - con un botón de **Apple**, **Google** o **Microsoft**, o
   - escribiendo tu **correo electrónico** y una contraseña.
3. Si usaste tu correo, recibirás un **código de verificación** en tu bandeja de entrada. Escríbelo en la
   pantalla para confirmar que el correo es tuyo (revisa también la carpeta de spam).
4. Listo: entrarás directamente a tu página de **Inicio**.

Si tu correo ya está registrado, la app te invitará a iniciar sesión en lugar de crear otra cuenta.

### Iniciar sesión

![Ventana "Entrar para continuar a VacuPet" con botones de Apple, Google y Microsoft, campo de correo, botón Continuar y la etiqueta naranja "Development mode" al pie](img/manual-login.png)

1. Pulsa **Ya tengo cuenta**.
2. Usa el mismo método con el que te registraste (botón social o tu correo).
3. Pulsa **Continuar** y sigue los pasos (contraseña o código).

> **¿Qué es "Development mode"?** Al pie de la ventana de inicio verás la etiqueta naranja
> *Development mode* y el texto *Secured by Clerk*. Clerk es el servicio que protege tu cuenta y tu
> contraseña. La etiqueta solo indica que el proyecto usa la versión de pruebas de Clerk (es un proyecto
> académico); **puedes usar la app con normalidad**.

### Cerrar sesión

Pulsa el **círculo de tu usuario** (arriba a la derecha) y elige **Cerrar sesión**. Desde ese mismo menú
puedes administrar tu cuenta.

> **Tu información es privada.** Solo tú ves tus mascotas y sus vacunas. Si alguien intenta abrir una
> página interna sin haber iniciado sesión, la app lo envía a la pantalla de inicio de sesión.

---

## 2. Inicio

Es lo primero que ves al entrar y responde una pregunta: **¿qué tengo que hacer hoy?** Para volver a ella,
pulsa **Inicio** en el menú o el logo de VacuPet.

![Inicio en la computadora: saludo "Hola, Prueba" con la frase roja "Tienes 1 vacuna vencida", la sección "Lo que toca" con Leptospirosis de Nono (vencida hace 79 días) y Antirrábica felina de Michi (próxima en 5 días), cada una con su botón "Registrar dosis"; las tarjetas de "Mis mascotas" (Michi, Nono y "Agregar mascota"), los "Accesos rápidos" y, abajo a la derecha, el botón redondo de la mascota compañera](img/manual-inicio-app.png)

De arriba abajo:

1. **Saludo y frase de estado.** Una sola frase con color te dice cómo vas:
   - en **verde**, *"Tus mascotas están al día"*;
   - en **ámbar**, *"Tienes N vacunas próximas esta semana"* (en los próximos 7 días);
   - en **rojo**, *"Tienes N vacunas vencidas"* (tiene prioridad sobre las demás).
2. **Lo que toca.** Hasta 5 vacunas que necesitan atención, primero las vencidas y luego las de los próximos
   7 días. Cada una muestra la mascota, la vacuna, su estado, cuánto falta (o cuánto venció) y la fecha.
   El botón **Registrar dosis** abre el formulario con esa vacuna **ya elegida**. Si no hay nada pendiente
   verás un mensaje de que todo está en orden.
3. **Mis mascotas.** Una tarjeta por mascota con su foto o avatar, su estado y su próxima vacuna. Tócala para
   abrir su ficha. La última tarjeta, **Agregar mascota**, abre el formulario de registro. En el celular las
   tarjetas se **deslizan hacia los lados** dentro de su franja.
4. **Accesos rápidos.** **Registrar vacuna** (si tienes una sola mascota va directo a su formulario; si tienes
   varias, te deja elegirla), **Nueva mascota**, **Ver calendario** y **Reportes y PDF**.

**Si aún no tienes mascotas**, Inicio te da la bienvenida con **3 pasos**: registra a tu mascota, agrega sus
vacunas y recibe alertas y reportes, con un botón para empezar.

> **¿Dónde quedaron las gráficas?** El antiguo *Panel* con indicadores y gráficos ahora está en
> **Reportes → Ver panel con gráficas** (ver [Panel con gráficas](#panel-con-gráficas)).

---

## 3. La mascota compañera

En todas las pantallas verás, abajo a la derecha, un **botón redondo con la foto o el avatar de tu mascota**.
Es tu *mascota compañera*: funciona como un pequeño chat al estilo tamagotchi.

![En el celular: la mascota compañera abajo a la derecha, con el globo "¡Woof! Tócame para cuidarme. También puedes arrastrarme." y un punto rojo de aviso de vacuna](img/manual-companera-pista.png)

![En el celular: el panel de la mascota compañera abierto sobre Inicio, con Nono "Tu compañera", sus mensajes "¡Woof!", el aviso amarillo "¡Me toca la vacuna Leptospirosis! Se venció hace 79 días. Ver mi ficha" y "Todo en orden por aquí", las barras Comida, Paseo, Baño y Cariño al 80 %, los botones Dar de comer, Pasear, Bañar y Acariciar, y el enlace "Cambiar compañera"](img/manual-companera.png)

- **Saludo:** al entrar, aparece un globo con **"¡Woof!"** si es perro o **"¡Miau!"** si es gato, junto con
  una pista para que sepas que puedes tocarla. La primera vez dice *"Tócame para cuidarme. También puedes
  arrastrarme."* y el botón tiene un **halo verde que late** hasta que lo abres. Después solo dice *"Tócame
  si quieres jugar."* (una vez por visita). De vez en cuando dice una frase corta según lo que necesite.
- **Punto rojo:** si la mascota tiene una vacuna **vencida o próxima**, el botón lleva un punto rojo.
- **Toca el botón** para abrir su panel. Ahí te habla en primera persona (*"¡Es hora de pasear!"*,
  *"Tengo hambre…"*, *"Ya me toca bañarme"*) y, si corresponde, te avisa de sus vacunas con el enlace
  **Ver mi ficha**. Para cerrarlo, pulsa la **X**, la tecla *Esc* o toca fuera del panel.

### Moverla a otro lugar

Si la mascota te tapa algo, **arrástrala** con el dedo o el ratón a cualquier parte de la pantalla:

- Se queda donde la sueltes, aunque cambies de pantalla o vuelvas otro día (en ese mismo navegador).
- Nunca se sale de la pantalla ni tapa la barra inferior del celular.
- Si la dejas arriba o a la izquierda, el globo y el panel se abren hacia el lado donde hay espacio.
- Un toque corto abre el panel; arrastrarla no lo abre.
- Para devolverla a la esquina de siempre, abre el panel y pulsa **Volver a su lugar**.

### Sus necesidades

El panel muestra cuatro barras de 0 a 100: **Comida**, **Paseo** (en gatos, **Juego**), **Baño** (en gatos,
**Aseo**) y **Cariño**. Empiezan en 80 y **bajan solas con el tiempo real**, aunque cierres la app:

| Barra | Baja por hora | De lleno (100) a vacío |
|---|---|---|
| Comida | 6 puntos | ~17 horas |
| Paseo / Juego | 5 puntos | 20 horas |
| Cariño | 4 puntos | 25 horas |
| Baño / Aseo | 1,5 puntos | ~2,8 días |

Los botones la atienden y ella te responde:

| Botón | Efecto |
|---|---|
| **Dar de comer** | Comida +40. |
| **Pasear** / **Jugar** | Paseo +35, pero Comida −5 y Baño −5 (se cansa y se ensucia). |
| **Bañar** / **Cepillar** | Baño +60 y Cariño +5. |
| **Acariciar** | Cariño +30. |

La mascota habla siempre de su **necesidad más baja**. Las barras son un juego para acompañarte: se guardan
**en tu navegador**, por lo que en el celular y en la computadora van por separado. Los avisos de vacunas, en
cambio, salen de tus datos reales.

### Elegir cuál es tu compañera

- Al registrar tu **primera mascota**, la casilla **Mostrar como mi mascota compañera** viene marcada.
- Para cambiarla, edita otra mascota y marca esa casilla (solo puede haber una; la anterior deja de serlo).
  En su ficha verás la etiqueta **Compañera**.
- Si tienes varias mascotas, en el panel también puedes pulsar **Cambiar compañera** para verla en este
  dispositivo.
- Si no marcaste ninguna, aparece la primera que registraste. Si no tienes mascotas, el botón no aparece.

---

## 4. Registrar y editar una mascota

### Ver tus mascotas

Pulsa **Mascotas** en el menú. Verás una tarjeta por mascota con su foto (o, si no tiene, su
[avatar](#el-avatar-de-tu-mascota)), nombre, especie, raza, edad y, si aplica, una etiqueta con sus vacunas
**próximas** (ámbar) o **vencidas** (rojo).

![Pantalla "Mis mascotas" con dos tarjetas: Michi (avatar de gato siamés, 3 años 8 meses, etiqueta ámbar "1 próxima") y Nono (avatar de perro mestizo, 6 meses, etiqueta roja "1 vencida"), y el botón verde "Nueva mascota"](img/captura-mascotas.png)

### Registrar una mascota nueva

1. En **Mascotas**, pulsa **Nueva mascota**.
2. Completa el formulario:

![Formulario "Nueva mascota": Nombre, Especie (Perro marcado, o Gato), la grilla "Avatar" con diez caras de perro (Mestizo seleccionado, Labrador, Beagle, Chihuahua, Pastor alemán, Husky, Poodle, Bulldog francés, Dálmata y Salchicha), Fecha de nacimiento, Raza (opcional), Peso en kg (opcional, ejemplo 4,5) y Foto (opcional, JPG, PNG o WEBP de hasta 2 MB) con la vista previa del avatar elegido](img/manual-nueva-mascota.png)

| Campo | ¿Obligatorio? | Notas |
|---|---|---|
| **Nombre** | Sí | El nombre de tu mascota. |
| **Especie** | Sí | **Perro** o **Gato**. Define qué vacunas se le pueden registrar y qué avatares puedes elegir. |
| **Avatar** | Ya viene uno marcado | Una carita ilustrada que representa a tu mascota si no subes foto (ver [El avatar de tu mascota](#el-avatar-de-tu-mascota)). |
| **Fecha de nacimiento** | Sí | No puede ser una fecha futura. Si no la sabes exacta, pon una aproximada: se usa para calcular la edad y el esquema de vacunas. |
| **Raza** | No | Por ejemplo "Mestizo" o "Siamés". |
| **Peso (kg)** | No | Puedes escribirlo con **coma o punto** (`4,5` o `4.5`). Debe estar entre 0 y 200 kg. |
| **Sexo** | No | **Macho**, **Hembra** o **Sin indicar**. |
| **Color o pelaje** | No | Por ejemplo "negro con manchas blancas". |
| **¿Está esterilizado/a?** | No | **Sí**, **No** o **No sé**. |
| **Número de microchip** | No | Letras, números y guiones (hasta 30). |
| **Alergias o condiciones** | No | Se destacan en ámbar en su ficha para no olvidarlas. |
| **Notas** | No | Cualquier dato útil para el veterinario. |
| **Mostrar como mi mascota compañera** | No | La hace aparecer como [mascota compañera](#3-la-mascota-compañera). |
| **Foto** | No | Formatos **JPG, PNG o WEBP** de **hasta 2 MB**. Verás una vista previa antes de guardar. Si eliges un archivo que no sirve, te avisa al instante (ver [Si la foto no se puede usar](#si-la-foto-no-se-puede-usar)). |

El formulario está ordenado en partes: **Datos básicos** (lo obligatorio), **Foto y avatar**, **Más sobre tu
mascota (opcional)** y **Salud (opcional)**. Las partes opcionales se pueden **plegar y desplegar** tocando su
título; si ya tienen datos, se abren solas.

![En el celular: la parte "Más sobre tu mascota (opcional)" con los botones Macho, Hembra y Sin indicar, los campos Raza, Color o pelaje y Peso, la pregunta "¿Está esterilizado/a?" con Sí, No y No sé, y debajo la parte "Salud (opcional)" con el número de microchip](img/manual-movil-datos-extra.png)

3. Pulsa **Registrar mascota**. Se abrirá su ficha.

Si algo no es válido (nombre vacío, fecha futura, peso fuera de rango, foto muy pesada o de otro formato),
verás un mensaje en rojo junto al campo y no se guardará nada. Lo que ya escribiste se conserva; solo la
foto habrá que volver a elegirla.

### El avatar de tu mascota

Si no quieres (o no puedes) subir una foto, VacuPet muestra un **avatar**: una carita ilustrada a color
que representa a tu mascota en la lista, en su ficha, en el esquema y en los reportes.

- Hay **16 avatares por raza**: **10 de perro** (Mestizo, Labrador, Beagle, Chihuahua, Pastor alemán,
  Husky, Poodle, Bulldog francés, Dálmata y Salchicha) y **6 de gato** (Común, Siamés, Persa, Atigrado,
  Negro y Azul ruso).
- En el formulario solo aparecen los de la **especie elegida**. Si cambias de Perro a Gato (o al revés),
  la grilla cambia y se marca el avatar por defecto de esa especie (Mestizo para perros, Común para gatos).
- Elige uno tocándolo: queda con borde verde y una marca en la esquina. No tiene que coincidir con la raza
  real; escoge el que más se parezca a tu mascota.
- **La foto tiene prioridad.** Si subes una foto, en la app se verá la foto, y el avatar queda guardado
  para cuando la quites. El formulario te lo recuerda: *"Si no subes foto, usaremos este avatar."*

![En el celular: formulario "Nueva mascota" con la especie Perro marcada y la grilla "Avatar" en tres columnas, con Mestizo seleccionado](img/manual-movil-nueva-mascota.png)

**Cambiar el avatar después:** abre la ficha de la mascota y pulsa **Cambiar avatar**, debajo de su imagen
(este enlace aparece cuando la mascota no tiene foto). Se abrirá el formulario de edición directamente en
la parte del avatar; elige otro y pulsa **Guardar cambios**. También puedes hacerlo desde **Editar**.

### Si la foto no se puede usar

Apenas eliges el archivo, la app revisa que sea una foto válida, **antes de guardar**:

- Formato permitido: **JPG, PNG o WEBP**.
- Peso máximo: **2 MB**.

Si el archivo no cumple, aparece una **alerta roja** debajo del campo Foto, el archivo se descarta y no se
muestra la vista previa. Ejemplos de mensajes:

- *"La foto pesa 3,3 MB. El máximo es 2 MB."*
- *"Formato no permitido (.gif). Usa JPG, PNG o WEBP."*

![Formulario de mascota con la alerta roja "La foto pesa 3,3 MB. El máximo es 2 MB." debajo del campo Foto; la vista previa sigue mostrando el avatar elegido](img/manual-alerta-foto.png)

Para solucionarlo, elige otra foto o reduce la que tienes (por ejemplo, haz una captura de pantalla de la
foto o compártela por una app de mensajería, que suele achicarla) y vuelve a seleccionarla. Si prefieres,
deja el campo vacío: tu mascota usará su avatar.

### Editar una mascota

1. Abre la ficha de la mascota y pulsa **Editar**.
2. Cambia lo que necesites y pulsa **Guardar cambios**.
   - Para cambiar el avatar, elige otro en la grilla **Avatar**.
   - Para cambiar la foto, elige otra; para quitarla, marca **Quitar la foto actual (se usará el
     avatar)**.
   - Si corriges la **fecha de nacimiento**, el esquema recomendado se recalcula con la nueva edad.
   - La **especie no se puede cambiar** si la mascota ya tiene vacunas registradas (para no mezclar
     vacunas de perro y de gato).

---

## 5. Ficha de la mascota e historial

Toca una mascota en **Mascotas** para abrir su ficha.

![Ficha de Michi: avatar de gato siamés con el enlace "Cambiar avatar" debajo, Gato · Siamés, edad 3 años 8 meses, nacimiento 10/03/2023, peso 4.2 kg, aviso ámbar "1 próxima", los botones Registrar vacuna, Esquema recomendado, Descargar carnet PDF, Editar y Eliminar mascota, y el historial con la Antirrábica felina (dosis 1) en estado Próxima, faltan 6 días](img/manual-ficha-mascota.png)

### Parte superior

Foto (o avatar), nombre, especie y raza, **edad** (calculada sola), fecha de nacimiento y peso. Si los
registraste, también verás sexo, si está esterilizado/a, color y microchip; las **alergias** aparecen en un
recuadro ámbar y las **notas** debajo. Si es tu mascota compañera, lleva la etiqueta **Compañera**. Si la
mascota no tiene foto, debajo del avatar aparece el enlace **Cambiar avatar**
([ver cómo](#el-avatar-de-tu-mascota)). Si tiene vacunas vencidas o próximas, aparece un recuadro de aviso
(rojo si hay vencidas, ámbar si solo hay próximas).

### Botones de acción

| Botón | Qué hace |
|---|---|
| **Registrar vacuna** | Abre el formulario para registrar una dosis ([sección 6](#6-registrar-una-vacuna)). |
| **Esquema recomendado** | Muestra qué vacunas tiene y cuáles le faltan ([sección 9](#9-esquema-recomendado)). |
| **Descargar carnet PDF** | Descarga su carnet de vacunación ([sección 13](#13-carnet-pdf-de-la-mascota)). |
| **Editar** | Modifica los datos de la mascota. |
| **Eliminar mascota** | La borra junto con sus vacunas ([sección 14](#14-eliminar-registros)). |

### Historial de vacunas

Lista todas las dosis de la **más reciente a la más antigua**. Cada fila muestra:

- **Aplicación:** fecha en que se puso la vacuna.
- **Vacuna** y, debajo, el **número de dosis** (Dosis 1, Dosis 2, Dosis 3…). La app las numera sola
  según el orden de las fechas.
- **Veterinario, lote y costo** (si los registraste; si no, aparece "—").
- **Próxima:** la fecha calculada para la siguiente dosis.
- **Estado:** *Al día* en verde, *Próxima* en ámbar (con los días que faltan) o *Vencida* en rojo (con los
  días de atraso).
- **Editar** / **Eliminar** de cada registro.

**¿Qué es "Reemplazada"?** Cuando una vacuna tiene varias dosis, solo la **última** cuenta para el estado
y las alertas. Las anteriores aparecen en gris con la etiqueta **Reemplazada**: siguen en el historial,
pero ya no generan avisos. Por ejemplo, en la ficha de Nono las dosis 1 y 2 de *Polivalente DHPP* están
reemplazadas por la dosis 3.

---

## 6. Registrar una vacuna

Es la tarea más frecuente y está pensada para hacerse en **menos de 1 minuto**.

1. Abre la ficha de la mascota y pulsa **Registrar vacuna**.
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

> **Atajo:** desde el [Esquema recomendado](#9-esquema-recomendado), el botón **Registrar** de cada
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

## 7. Qué significan los colores (estados)

Cada vacuna (su última dosis) tiene uno de estos estados:

| Estado | Color | Cuándo aparece | Qué hacer |
|---|---|---|---|
| **Al día** | Verde | Faltan **más de 15 días** para la próxima dosis. | Nada por ahora. |
| **Próxima** | Ámbar | Faltan **15 días o menos** (incluido hoy). Se muestra "Faltan *n* días". | Agenda la cita con tu veterinario. |
| **Vencida** | Rojo | La próxima fecha **ya pasó**. Se muestra "*n* días de atraso". | Consulta a tu veterinario lo antes posible. |
| **Reemplazada** | Gris | Es una dosis antigua; ya hay una más reciente de la misma vacuna. | Nada: solo queda como historial. |

---

## 8. El aviso de alertas (banner)

En la parte superior de **todas** las pantallas aparece una franja con el resumen de alertas:

- **Franja roja** (con un triángulo de alerta): hay al menos una vacuna vencida, por ejemplo *"1 vacuna
  vencida y 1 próxima (en 15 días o menos)."*
- **Franja ámbar** (con un reloj): no hay vencidas, pero sí vacunas que tocan en 15 días o menos.
- **Franja verde** (con una marca de visto): *"Todo al día: no hay vacunas vencidas ni próximas en los
  siguientes 15 días."*

Pulsa **Ver alertas en el calendario** para ver el detalle de cada alerta. Cuando registras la nueva
dosis de una vacuna, su alerta desaparece sola.

(Si todavía no has registrado ninguna vacuna, la franja no aparece.)

---

## 9. Esquema recomendado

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

## 10. Calendario

Pulsa **Calendario** en el menú para ver las próximas dosis de **todas** tus mascotas mes a mes.

![Calendario de diciembre de 2026 con el día 9 marcado como hoy, una dosis "Michi · Antirrábica felina" en ámbar el día 15, leyenda de colores, la lista "Dosis de diciembre 2026" y la sección Alertas con una vencida y una próxima](img/captura-calendario.png)

- Cada dosis aparece en su fecha con el nombre de la mascota y la vacuna, del **color de su estado**.
  Pulsa sobre ella para abrir la ficha de la mascota.
- El día de **hoy** está marcado con un círculo verde.
- Usa **←** y **→** para cambiar de mes y **Hoy** para volver al mes actual.
- Debajo, **Dosis de *mes*** lista las dosis de ese mes con la fecha y los días que faltan.
- La sección **Alertas** muestra primero las **Vencidas** (con los días de atraso) y luego las
  **Próximas 15 días**.

---

## 11. Cuidado (guías de aseo)

Pulsa **Cuidado** en el menú. Son **guías sencillas de aseo y bienestar** para perros y gatos, con pasos
claros. No guardan nada en tu cuenta: son de consulta.

![En el celular: pantalla Cuidado con el selector Perro (en verde) y Gato, las pestañas Aseo, Salud y Rutina, la tarjeta azul "Esquema básico de aseo, Especial para Nono" con el botón Ver, y la grilla de tarjetas de colores "Elementos esenciales de higiene" y "Lista de verificación", cada una con un corazón](img/manual-cuidado.png)

1. **Perro o Gato:** elige la especie (la opción activa se ve en verde). Al entrar se elige sola según tu
   mascota compañera; arriba a la derecha aparece su nombre.
2. **Aseo · Salud · Rutina:** cada pestaña tiene su color: **Aseo** azul, **Salud** verde petróleo y
   **Rutina** naranja.
   - **Aseo:** baño paso a paso, corte de uñas, limpieza de oídos, cepillado dental y del pelo (en gatos,
     arenero, bolas de pelo y baño solo cuando hace falta).
   - **Salud:** revisión semanal en casa, parásitos, peso, señales de alerta y vacunas.
   - **Rutina:** un día ideal, paseo o juego, comida y descanso.
3. **Tarjeta grande:** la guía principal de la pestaña (por ejemplo *Esquema básico de aseo*). Pulsa **Ver**.
4. **Tarjetas de colores:** toca cualquiera para abrir su guía.

### La guía (ventana)

![Guía "Esquema básico de aseo" abierta en el celular: ilustración de utensilios, descripción, recuadro verde "Frecuencia recomendada", materiales en etiquetas y los pasos numerados](img/manual-cuidado-modal.png)

Cada guía muestra la **frecuencia recomendada**, los **materiales**, el **paso a paso** numerado, **consejos**
y el recordatorio *"Consulta a tu veterinario ante cualquier duda"*. Ciérrala con la **X**, la tecla *Esc* o
tocando fuera. En el celular se abre desde abajo y se desliza para leer.

### Favoritos y lista de verificación

- Toca el **corazón** de una tarjeta para guardarla en favoritos y el botón **Favoritos (n)** para ver solo esas.
- La tarjeta **Lista de verificación** tiene las tareas de aseo de la semana: márcalas a medida que las
  haces y mira la barra de avance. Se reinicia sola cada lunes, o cuando pulsas **Reiniciar semana**.
- Los favoritos y la lista se guardan **en tu navegador** (no en tu cuenta).

---

## 12. Reportes

Pulsa **Reportes** en el menú. Esta pantalla responde dos preguntas: **¿cómo van las vacunas de mis
mascotas?** y **¿qué tengo que hacer ahora?** Todo se lee de arriba abajo, en una sola página, sin pestañas
ni tablas. Si prefieres números y gráficos, pulsa **Ver panel con gráficas**
([ver abajo](#panel-con-gráficas)).

![Reportes en la computadora: botones "Ver panel con gráficas" y "Descargar PDF", filtros "Ver mascota" (Todas, Michi, Nono) y "Período (historial y gastos)" (Todo, Últimos 12 meses, Este año, Año pasado), resumen "Tienes 2 mascotas. 1 vacuna vencida, 1 vacuna esencial sin aplicar y 1 que toca en los próximos 15 días." con los indicadores Vencidas 1, Sin aplicar 1, En 15 días 1 y Gasto B/. 108.50, y las tarjetas de Michi (protección 50 %, Triple felina FVRCP sin aplicar, Antirrábica felina en 5 días) y de Nono (protección 100 %, Leptospirosis vencida, próximas dosis y gasto B/. 108.50)](img/manual-reportes.png)

### Resumen e indicadores

Arriba verás una **frase que resume la situación**, por ejemplo: *"Tienes 2 mascotas. 1 vacuna vencida,
1 vacuna esencial sin aplicar y 1 que toca en los próximos 15 días."* Debajo, cuatro números:

| Indicador | Qué cuenta |
|---|---|
| **Vencidas** | Vacunas cuya próxima dosis ya pasó. |
| **Sin aplicar** | Vacunas esenciales que tu mascota ya debería tener y nunca se registraron. |
| **En 15 días** | Vacunas que tocan en los próximos 15 días. |
| **Gasto** | Lo que gastaste en vacunas en el período elegido (debajo dice cuál, p. ej. *Todo el historial*). |

### Filtros

Los filtros son botones redondeados (chips). El que está activo se ve en verde. Al tocar uno, la página se
actualiza sola; no hay que pulsar "Aplicar".

- **Ver mascota:** *Todas* o una mascota en particular (aparece solo si tienes más de una mascota).
- **Período (historial y gastos):** *Todo*, *Últimos 12 meses*, *Este año* o *Año pasado*. Este filtro cambia
  **solo el historial y los gastos**. La protección, lo que hay que hacer y las próximas dosis siempre
  muestran la situación de **hoy**.

### Una tarjeta por mascota

Cada mascota tiene su propia tarjeta con su foto o avatar, nombre (tócalo para abrir su ficha), especie y
edad. De arriba abajo:

1. **Carnet PDF:** botón en la esquina para descargar su carnet de vacunación
   ([sección 13](#13-carnet-pdf-de-la-mascota)).
2. **Protección:** el porcentaje de sus vacunas **esenciales** al día, con una barra (verde al 100 %, ámbar
   o roja si falta) y una frase como *"Le falta 1 vacuna esencial."* y *"1 de 2 vacunas esenciales al
   día"*. Si la mascota es tan joven que aún no le toca ninguna vacuna esencial, se dice con una frase en
   lugar del porcentaje.
3. **Qué hacer ahora:** las vacunas que necesitan atención, con una etiqueta (*Vencida* en rojo o *Sin
   aplicar*), el motivo en palabras simples (*"Aún no tiene esta vacuna."*, *"Venció hace 78 días."*), la
   enfermedad que previene y un botón **Registrar** que abre el formulario con esa vacuna ya elegida. Si
   una vacuna vencida es opcional, se indica *"Es opcional: pregunta a tu veterinario si la necesita."*
   Si no hay nada urgente verás *"Nada pendiente por ahora."*; las vacunas que todavía no le tocan por edad
   aparecen como *"Cuando tenga la edad: …"*.
4. **Próximas dosis:** cuándo toca cada vacuna (*"En 6 días"* y la fecha), si es *Refuerzo* o qué dosis de
   la serie es (*"Dosis 2 de 3"*). Las que tocan en 15 días o menos llevan la etiqueta *Próxima* en ámbar.
5. **Gasto en vacunas:** el total del período elegido y cuántas vacunas no tienen costo registrado.
6. **Ver historial (*n* vacunas):** tócalo para desplegar la lista de vacunas aplicadas en el período
   (fecha, vacuna, veterinaria y costo). Tócalo otra vez para plegarla.

### Todas tus mascotas

Al final hay dos recuadros con datos de todas tus mascotas juntas (si filtraste una mascota, solo de ella):

- **Gasto por mes:** un gráfico de barras con lo gastado cada mes (hasta 12 meses). Si solo hubo gasto en
  un mes, se muestra una frase en lugar del gráfico.
- **Dónde se vacunaron:** cada veterinaria o clínica con cuántas vacunas aplicó y a qué mascotas. Las vacunas
  sin veterinario aparecen como *"Sin especificar"*.

### Panel con gráficas

En **Reportes**, pulsa **Ver panel con gráficas** (arriba, junto a *Descargar PDF*). Resume con números y
gráficos la situación de **todas** tus mascotas. Para regresar, pulsa **Volver a reportes**.

![Panel de gráficas con el botón "Volver a reportes", seis indicadores (2 mascotas, 6 vacunas aplicadas, 2 al día, 1 próxima, 1 vencida, gasto total B/. 108.50), gráfico de dona del estado de las vacunas, lista de próximas dosis, gráfico de gasto por mes y gráfico de cumplimiento por mascota](img/captura-dashboard.png)

#### Indicadores (tarjetas de arriba)

| Indicador | Qué significa |
|---|---|
| **Mascotas** | Cuántas mascotas tienes registradas. |
| **Vacunas aplicadas** | Total de dosis registradas (todas, incluidas las antiguas). |
| **Al día** (verde) | Vacunas cuya próxima dosis está a más de 15 días. |
| **Próximas (15 días)** (ámbar) | Vacunas que tocan en los próximos 15 días o hoy. |
| **Vencidas** (rojo) | Vacunas cuya próxima dosis ya pasó. |
| **Gasto total** | Suma de los costos que registraste (en balboas, B/.). |

Los indicadores Al día / Próximas / Vencidas cuentan solo la **última dosis de cada vacuna** de cada
mascota; las dosis anteriores ya fueron "reemplazadas" por la más reciente.

#### Gráficos y listas

- **Estado de las vacunas:** una dona con los colores verde (al día), ámbar (próximas) y rojo
  (vencidas). En el centro aparece el total de vacunas consideradas.
- **Próximas dosis (30 días):** las vacunas que tocan en el próximo mes, con la fecha, cuántos días faltan
  y su estado. **Toca el nombre de la mascota** para abrir su ficha.
- **Gasto por mes:** barras con lo gastado en los últimos 12 meses (solo vacunas con costo registrado).
- **Cumplimiento por mascota:** qué porcentaje del esquema esencial tiene al día cada mascota
  (ver [Esquema recomendado](#9-esquema-recomendado)).

Si aún no tienes mascotas, el panel muestra los indicadores en cero y un botón para registrar la primera.

### Descargar el informe en PDF

1. Entra a **Reportes** y, si quieres, elige los filtros.
2. Pulsa **Descargar PDF** (arriba a la derecha; en el celular, debajo del título).

El PDF trae el mismo contenido que ves en pantalla (resumen, una sección por mascota y "Todas tus
mascotas") **con los mismos filtros**. Se llama `reporte-vacunas-<fecha>.pdf`, o
`reporte-<mascota>-<fecha>.pdf` si elegiste una sola mascota. Son solo **2 clics** desde cualquier
pantalla (Reportes → Descargar PDF).

![Reportes en el celular: botón "Descargar PDF" a lo ancho bajo el título, los chips de filtros que pasan a la línea siguiente, la frase de resumen y los cuatro indicadores en dos columnas, y la barra inferior con Reportes resaltado](img/manual-movil-reportes.png)

---

## 13. Carnet PDF de la mascota

Es el documento ideal para llevar a la veterinaria, a una guardería o en un viaje.

1. Abre la ficha de la mascota (**Mascotas** → toca la mascota).
2. Pulsa **Descargar carnet PDF**.

Con **2 clics** desde la lista de mascotas se descarga un archivo llamado `carnet-<nombre>-<fecha>.pdf`.

También puedes descargarlo desde **Reportes**, con el botón **Carnet PDF** de la tarjeta de cada mascota.
El archivo incluye:

- datos de la mascota (especie, raza, edad, nacimiento, peso y, si los registraste, sexo, color,
  microchip y si está esterilizado/a),
- el historial completo de vacunas (vacuna, fecha, veterinario, lote, próxima fecha y estado),
- las próximas dosis y el porcentaje de cumplimiento,
- vacunas faltantes y pendientes por edad, y el gasto total,
- la fecha de emisión y el aviso *"Información referencial. Consulte a su médico veterinario."*

---

## 14. Eliminar registros

Toda eliminación pide **confirmación** en una ventana; puedes cancelar o cerrarla con la tecla *Esc*.
**Las eliminaciones no se pueden deshacer.**

### Eliminar una dosis de vacuna

En el historial de la ficha, pulsa **Eliminar** en la fila y confirma. Las demás dosis de esa vacuna **se
renumeran** y sus próximas fechas **se recalculan** automáticamente.

### Eliminar una mascota

En la ficha, pulsa **Eliminar mascota**. La app te pregunta *"¿Eliminar a <nombre>?"* y te avisa que
**también se borrarán todas sus vacunas registradas y su foto**. Al confirmar, la mascota deja de aparecer
en Inicio, alertas, calendario y reportes.

---

## 15. Uso en el celular

VacuPet se adapta a la pantalla del celular. Solo abre **https://vacupet.vercel.app** en el navegador de
tu teléfono.

| Inicio | Mascotas | Calendario |
|---|---|---|
| ![Inicio en el celular: franja roja de alertas, saludo con la frase "Tienes 1 vacuna vencida", la sección Lo que toca con botones Registrar dosis a lo ancho, el botón redondo de la mascota compañera y la barra inferior de cinco botones con Inicio resaltado](img/manual-movil-inicio.png) | ![Lista de mascotas en el celular con las tarjetas de Michi y Nono, cada una con su avatar, una debajo de otra](img/manual-movil-mascotas.png) | ![Calendario de diciembre de 2026 en el celular con un punto ámbar el día 15, flechas para cambiar de mes y la lista de dosis del mes debajo](img/manual-movil-calendario.png) |

| Nueva mascota | Cuidado | Reportes |
|---|---|---|
| ![Formulario Nueva mascota en el celular con la grilla de avatares en tres columnas](img/manual-movil-nueva-mascota.png) | ![Cuidado en el celular con el selector Perro/Gato, las pestañas y la tarjeta azul de aseo](img/manual-cuidado.png) | ![Reportes en el celular con el botón Descargar PDF, los chips de filtros y el resumen con cuatro indicadores](img/manual-movil-reportes.png) |

Diferencias con la computadora:

- El menú está en una **barra inferior fija** con cinco botones: **Inicio**, **Mascotas**, **Calendario**,
  **Cuidado** y **Reportes**. La sección en la que estás aparece resaltada en verde.
- La **mascota compañera** flota justo encima de la barra inferior, a la derecha. Si tapa algo,
  **arrástrala** a otro lugar (ver [Moverla a otro lugar](#moverla-a-otro-lugar)).
- En **Inicio**, las tarjetas de *Mis mascotas* se deslizan hacia los lados.
- El **historial de vacunas** se muestra en tarjetas en lugar de tabla.
- En el **calendario**, cada dosis se marca con un **punto de color**; el detalle aparece debajo, en
  *Dosis de <mes>*.
- En **Nueva mascota** y **Editar**, los avatares se muestran en una grilla de tres columnas; desliza hacia
  abajo para ver todos.
- En **Reportes**, el botón **Descargar PDF** queda debajo del título, los chips de filtros pasan a la
  línea siguiente si no caben, los indicadores se ordenan en dos columnas y las tarjetas de las mascotas
  van una debajo de otra. Todo cabe en el ancho de la pantalla: no hace falta deslizar hacia los lados.
- Los íconos de la barra inferior y de los botones siempre van acompañados de su texto.

---

## 16. Preguntas frecuentes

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
Inicio, las alertas, el calendario y los reportes. La app te pide confirmación antes.

**¿Por qué el gasto no incluye algunas vacunas?**
Porque solo se suman las vacunas que tienen un **costo registrado**. Las que no lo tienen se ignoran, y la
parte *Gasto en vacunas* de cada mascota en **Reportes** te indica cuántas son (por ejemplo, "1 vacuna sin
costo registrado."). Revisa también el filtro *Período*: si elegiste *Este año*, no se suman
las vacunas de años anteriores. Para incluir una vacuna sin costo, edítala y escribe su costo en *Datos
opcionales*.

**¿Cómo cambio el avatar de mi mascota?**
Abre su ficha y pulsa **Cambiar avatar** (debajo de su imagen), o pulsa **Editar**. Elige otra carita en la
grilla **Avatar** y pulsa **Guardar cambios**. Solo verás los avatares de su especie. Si tu mascota tiene
foto, en la app se sigue viendo la foto: el avatar se usa cuando no hay foto (para volver al avatar, marca
**Quitar la foto actual** al editar).

**¿Por qué no se sube mi foto?**
La foto debe ser **JPG, PNG o WEBP** y pesar **2 MB o menos**. Si no cumple, al elegirla verás una alerta
roja, por ejemplo *"La foto pesa 3,3 MB. El máximo es 2 MB."* o *"Formato no permitido (.gif). Usa JPG,
PNG o WEBP."*, y el archivo se descarta. Elige otra foto o reduce su tamaño y vuelve a intentarlo
(ver [Si la foto no se puede usar](#si-la-foto-no-se-puede-usar)). Si el formulario muestra otro error
(por ejemplo, falta el nombre), la foto también hay que volver a elegirla.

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

**¿Dónde está el Panel que había antes?**
Ahora la primera pantalla es **Inicio**. Los indicadores y gráficos están en **Reportes → Ver panel con
gráficas**. Si tenías guardada la dirección antigua (`/dashboard`), te lleva a Inicio.

**¿Cómo cambio la mascota que aparece flotando?**
Edita la mascota que quieras y marca **Mostrar como mi mascota compañera**, luego pulsa **Guardar cambios**.
También puedes usar **Cambiar compañera** dentro de su panel (solo en ese dispositivo).

**La mascota compañera me tapa un botón.**
Arrástrala a otro lugar de la pantalla. Para devolverla a su esquina, abre su panel y pulsa
**Volver a su lugar**.

**Las barras de mi compañera volvieron a 80, ¿por qué?**
Se guardan en el navegador. Si borras los datos del navegador, usas modo incógnito u otro dispositivo,
empiezan de nuevo en 80. Es solo un juego: tus mascotas y vacunas no se ven afectadas.

**¿Por qué no veo la franja de alertas?**
Aparece en cuanto registras la primera vacuna. Si está verde, significa que todo está al día.

---

> **Información referencial. Consulte a su médico veterinario.**

*VacuPet · Proyecto final de Tópicos Especiales II · Universidad Tecnológica de Panamá · Christian Dutary.*
