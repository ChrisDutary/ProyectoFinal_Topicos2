# Criterios de aceptación

Las historias **HU-01 a HU-23** (autenticación, mascotas, vacunas, próxima fecha y estado, esquema, calendario y alertas,
reportes y PDF) con sus escenarios **Dado / Cuando / Entonces** están en
[historias-de-usuario.md](../historias-de-usuario.md). Se verificaron con pruebas unitarias (lógica de dominio) y con
17 pruebas end-to-end en el navegador con datos reales ([BITACORA.md § Fase 3a](../BITACORA.md)).

Aquí se agregan los criterios de las funciones nuevas de las Fases 6 y 7.

### HU-24 · Ver primero lo que toca (Inicio)
**Como** dueño **quiero** que al entrar vea lo que toca hoy **para** no buscarlo en varias pantallas.
- **Dado** que inicié sesión, **cuando** entro a la app, **entonces** llego a **Inicio** con una frase de estado, la lista
  *Lo que toca* (vencidas y próximas con botón *Registrar dosis*), mis mascotas y accesos rápidos.
- **Dado** que no tengo mascotas, **cuando** entro a Inicio, **entonces** veo una bienvenida con un botón para registrar la primera.
- **Dado** que tenía guardada la dirección `/dashboard`, **cuando** la abro, **entonces** me lleva a `/inicio`.

### HU-25 · Mascota compañera
**Como** dueño **quiero** una mascota flotante que me hable **para** recordar sus cuidados de forma divertida.
- **Dado** que tengo al menos una mascota, **cuando** abro cualquier pantalla, **entonces** veo un botón redondo con su foto o
  avatar y un globo con *"¡Woof!"* (perro) o *"¡Miau!"* (gato) más una pista para tocarla.
- **Dado** que toco el botón, **cuando** se abre el panel, **entonces** veo cuatro barras (comida, paseo, baño y cariño) que
  bajan con el tiempo y botones que las suben, según RN-11.
- **Dado** que una vacuna de la mascota está vencida o próxima, **entonces** el botón lleva un punto rojo y el chat lo avisa
  con el enlace *Ver mi ficha*.
- **Dado** que arrastro el botón, **cuando** lo suelto, **entonces** queda en ese lugar (sin salirse de la pantalla), no se
  abre el chat y puedo devolverlo con *Volver a su lugar*.

### HU-26 · Guías de cuidado
**Como** dueño **quiero** guías de aseo paso a paso **para** bañar, cepillar y cuidar bien a mi mascota.
- **Dado** que entro a **Cuidado**, **cuando** elijo Perro o Gato y una pestaña (Aseo, Salud, Rutina), **entonces** veo las
  guías de esa especie y tema.
- **Dado** que abro una guía, **entonces** se muestra en una ventana con frecuencia, materiales y pasos numerados, y se
  cierra con la X, la tecla *Esc* o tocando fuera.
- **Dado** que marco una guía como favorita o una tarea de la lista semanal, **cuando** vuelvo otro día, **entonces** sigue
  marcada (la lista se reinicia cada lunes).

### HU-27 · Datos opcionales y mascota principal
**Como** dueño **quiero** registrar más datos de mi mascota **para** tener su ficha completa.
- **Dado** que registro o edito una mascota, **entonces** puedo llenar (opcional) sexo, esterilizado, color, microchip,
  alergias y notas; si los dejo vacíos se guarda igual.
- **Dado** que tiene alergias, **entonces** la ficha las muestra en un recuadro destacado y el carnet PDF las incluye.
- **Dado** que marco *Mostrar como mi mascota compañera*, **cuando** guardo, **entonces** esa mascota pasa a ser la principal
  y la anterior deja de serlo (solo puede haber una).

### HU-28 · Portada clara
**Como** visitante **quiero** entender rápido qué hace la app **para** decidir si me registro.
- **Dado** que no inicié sesión, **cuando** abro la portada, **entonces** veo la descripción, ocho funciones y los botones
  *Crear cuenta gratis* y *Ya tengo cuenta*.
- **Dado** que ya inicié sesión, **entonces** los botones son *Entrar a VacuPet* y *Ver a mis mascotas*.
