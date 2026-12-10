/** Nombres de los íconos disponibles (se reexportan desde `@/components/marca`). */
export const NOMBRES_ICONO = [
  "panel", // dashboard
  "mascotas", // huella
  "calendario",
  "reportes", // gráfico
  "vacuna", // jeringa
  "alerta", // triángulo
  "info", // círculo con i
  "check", // al día
  "reloj", // próxima
  "escudo", // protección / cumplimiento
  "dinero", // gasto
  "descargar", // PDF
  "documento", // carnet
  "mas", // agregar
  "editar", // lápiz
  "eliminar", // papelera
  "camara", // foto
  "flecha-izquierda",
  "flecha-derecha",
  "perro",
  "gato",
  "veterinaria", // clínica / estetoscopio
  "inicio", // casa (pestaña Inicio)
  "cuidado", // gota con brillo (aseo)
  "corazon", // favorito
  "burbuja", // globo de diálogo (compañero)
  "cerrar", // X
] as const;

export type NombreIcono = (typeof NOMBRES_ICONO)[number];
