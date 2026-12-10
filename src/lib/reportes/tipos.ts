/**
 * Tipos de la capa de construcción de reportes (A4).
 * Módulo PURO: no accede a la BD ni al reloj; recibe `hoy` como parámetro.
 */
import type {
  CatalogoVacuna,
  EstadoVacuna,
  Especie,
  FechaISO,
  ItemEsquema,
  Mascota,
  ResumenDashboard,
  TotalPorClave,
  VacunaAplicadaDetalle,
  VacunaConEstado,
} from "@/types/dominio";

/**
 * Datos crudos del usuario (misma forma que `DatosReportes` de
 * `@/servicios/reportes`, que es server-only; aquí se repite la forma para no
 * depender del servicio desde un módulo puro).
 */
export type DatosInforme = {
  mascotas: Mascota[];
  aplicaciones: VacunaAplicadaDetalle[];
  catalogo: CatalogoVacuna[];
};

// ----------------------------- Parámetros ----------------------------

/** Período que filtra el historial, los gastos y las veterinarias. */
export type Periodo = "todo" | "12m" | "anio" | "anio-anterior";

/** Parámetros del reporte (vienen de la URL, ya validados). */
export type ParametrosReporte = {
  mascotaId?: string;
  periodo: Periodo;
  /** Mensajes de parámetros inválidos que se descartaron. */
  errores: string[];
};

/** Rango inclusivo sobre fecha_aplicacion (sin límites = todo el historial). */
export type Rango = { desde?: FechaISO; hasta?: FechaISO };

export type MascotaResumen = Pick<Mascota, "id" | "nombre" | "especie">;

/** Aplicación con su estado; `estado` = null si la dosis ya fue reemplazada. */
export type FilaHistorial = VacunaAplicadaDetalle & {
  estado: EstadoVacuna | null;
  diasRestantes: number | null;
};

export type CumplimientoMascota = {
  mascota: MascotaResumen;
  porcentaje: number;
  /** Obligatorias en categoría "aplicada". */
  cumplidas: number;
  /** Obligatorias aplicables por edad (divisor del porcentaje). */
  aplicables: number;
  faltantes: number;
};

export type VeterinariaFila = TotalPorClave & { mascotas: string[] };

// ------------------------ Reporte por mascota ------------------------

/** Algo que hay que hacer ya: una vacuna vencida o una esencial sin aplicar. */
export type Pendiente = {
  vacunaId: string;
  vacunaNombre: string;
  /** Enfermedad que previene (texto del catálogo). */
  previene: string;
  obligatoria: boolean;
  tipo: "vencida" | "sin_aplicar";
  /** Explicación en palabras simples. */
  motivo: string;
  /** Días de atraso (solo vencidas). */
  diasAtraso: number | null;
};

/** Próxima dosis (última aplicación de cada vacuna con fecha de hoy en adelante). */
export type ProximaDosis = {
  aplicacionId: string;
  vacunaId: string;
  vacunaNombre: string;
  fecha: FechaISO;
  diasRestantes: number;
  estado: EstadoVacuna;
  /** "Dosis 2 de 3" o "Refuerzo" si la vacuna está en el esquema; si no, null. */
  detalle: string | null;
};

/** Vacuna que todavía no toca por la edad de la mascota. */
export type PendientePorEdad = { vacunaNombre: string; desdeSemanas: number };

export type NivelProteccion = "completa" | "parcial" | "baja" | "sin_esquema";

export type Proteccion = {
  /** % del esquema obligatorio al día (0–100). */
  porcentaje: number;
  cumplidas: number;
  aplicables: number;
  faltantes: number;
  nivel: NivelProteccion;
  /** "Tiene todas sus vacunas esenciales al día." / "Le falta 1 vacuna esencial." */
  frase: string;
};

export type GastoMascota = {
  total: number;
  porAnio: TotalPorClave[];
  /** Aplicaciones del período sin costo registrado (no se suman). */
  sinCosto: number;
};

export type ResumenMascota = {
  mascota: Mascota;
  especie: string;
  edad: string;
  proteccion: Proteccion;
  pendientes: Pendiente[];
  porEdad: PendientePorEdad[];
  proximas: ProximaDosis[];
  /** Aplicaciones del período, más recientes primero. */
  historial: FilaHistorial[];
  gasto: GastoMascota;
};

export type ResumenGeneral = {
  mascotas: number;
  vencidas: number;
  sinAplicar: number;
  /** Dosis que tocan en los próximos DIAS_ALERTA días. */
  proximas: number;
  /** Gasto del período. */
  gasto: number;
  /** Resumen en lenguaje natural. */
  frase: string;
};

export type ReporteMascotas = {
  hoy: FechaISO;
  periodo: Periodo;
  /** "Todo el historial", "Últimos 12 meses", "Año 2026"... */
  etiquetaPeriodo: string;
  rango: Rango;
  /** Mascota filtrada (solo si existe en los datos). */
  mascotaId?: string;
  mascotas: ResumenMascota[];
  general: ResumenGeneral;
  /** Meses del período con gasto (orden cronológico), para tablas. */
  gastoPorMes: TotalPorClave[];
  /** Hasta 12 meses seguidos (con ceros) terminando en el fin del período, para el gráfico. */
  gastoMensual: TotalPorClave[];
  veterinarias: VeterinariaFila[];
  /** Aplicaciones dentro del período (de las mascotas mostradas). */
  aplicacionesPeriodo: number;
};

// ------------------------------ Dashboard ----------------------------

export type DatoEstado = { estado: EstadoVacuna; etiqueta: string; valor: number };

export type DatosDashboard = {
  resumen: ResumenDashboard;
  porEstado: DatoEstado[];
  /** 12 meses terminando en el mes de `hoy`, con 0 en meses sin gasto. */
  gastoUltimos12Meses: TotalPorClave[];
  cumplimiento: CumplimientoMascota[];
  proximas30: VacunaConEstado[];
};

// ------------------------------- Carnet ------------------------------

export type DatosCarnet = {
  mascota: Mascota;
  especieEtiqueta: string;
  edadSemanas: number;
  emitido: FechaISO;
  historial: FilaHistorial[];
  /** Última aplicación de cada vacuna con su próxima dosis, por proxima_fecha asc. */
  proximasDosis: VacunaConEstado[];
  porcentajeCumplimiento: number;
  faltantes: ItemEsquema[];
  pendientesPorEdad: ItemEsquema[];
  gastoTotal: number;
};

// --------------------------------- PDF -------------------------------

/** Representación tabular (texto ya formateado) para el PDF. */
export type SeccionTabla = {
  titulo: string;
  columnas: string[];
  /** Ancho relativo de cada columna (suma libre). */
  anchos?: number[];
  filas: string[][];
  vacio: string;
  pie?: string;
};

/** Bloque de una mascota en el PDF del reporte. */
export type BloqueMascotaPdf = {
  nombre: string;
  /** "Perro · Mestizo · 2 años" */
  linea: string;
  /** "Protección: 50 %. Le falta 1 vacuna esencial." */
  proteccion: string;
  secciones: SeccionTabla[];
  /** "Gasto en el período: B/. 100.50 (2024: B/. 65.00 · 2025: B/. 35.50)" */
  gasto: string;
};

/** PDF del reporte: resumen, una sección por mascota y datos generales. */
export type DocumentoReporte = {
  titulo: string;
  subtitulo: string;
  resumen: string;
  indicadores: [string, string][];
  mascotas: BloqueMascotaPdf[];
  generales: SeccionTabla[];
};

export const ETIQUETA_ESPECIE: Record<Especie, string> = { perro: "Perro", gato: "Gato" };
