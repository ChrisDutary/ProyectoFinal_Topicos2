/**
 * Tipos de la capa de construcción de reportes (A4).
 * Módulo PURO: no accede a la BD ni al reloj; recibe `hoy` como parámetro.
 */
import type {
  CatalogoVacuna,
  EstadoVacuna,
  Especie,
  FechaISO,
  FiltrosReporte,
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

export type TipoInforme =
  | "historial"
  | "faltantes"
  | "proximas"
  | "vencidas"
  | "cumplimiento"
  | "gastos"
  | "veterinarias";

export type DiasProximas = 30 | 60 | 90;

/** Qué filtros aplican a cada informe (el formulario solo muestra esos campos). */
export type FiltrosAplicables = {
  mascota: boolean;
  vacuna: boolean;
  fechas: boolean;
  dias: boolean;
};

export type MetaInforme = {
  id: TipoInforme;
  titulo: string;
  descripcion: string;
  filtros: FiltrosAplicables;
};

/** Parámetros completos de un reporte (pestaña + filtros validados). */
export type ParametrosReporte = {
  tab: TipoInforme;
  filtros: FiltrosReporte;
  dias: DiasProximas;
  /** Mensajes de filtros inválidos que se descartaron. */
  errores: string[];
};

export type MascotaResumen = Pick<Mascota, "id" | "nombre" | "especie">;

// ------------------------------ Informes -----------------------------

/** Fila del historial: la aplicación con su estado; `estado` = null si la dosis ya fue reemplazada. */
export type FilaHistorial = VacunaAplicadaDetalle & {
  estado: EstadoVacuna | null;
  diasRestantes: number | null;
};

export type InformeHistorial = {
  tipo: "historial";
  grupos: { mascota: MascotaResumen; filas: FilaHistorial[] }[];
  total: number;
};

export type FaltantesMascota = {
  mascota: MascotaResumen;
  edadSemanas: number;
  porcentajeCumplimiento: number;
  faltantes: ItemEsquema[];
  pendientesPorEdad: ItemEsquema[];
};

export type InformeFaltantes = {
  tipo: "faltantes";
  mascotas: FaltantesMascota[];
  totalFaltantes: number;
};

export type InformeProximas = {
  tipo: "proximas";
  dias: DiasProximas;
  filas: VacunaConEstado[];
};

export type InformeVencidas = {
  tipo: "vencidas";
  /** diasAtraso = -diasRestantes (siempre > 0). */
  filas: (VacunaConEstado & { diasAtraso: number })[];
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

export type InformeCumplimiento = {
  tipo: "cumplimiento";
  mascotas: CumplimientoMascota[];
  /** Promedio simple de los porcentajes (entero) o null si no hay mascotas. */
  promedio: number | null;
};

export type InformeGastos = {
  tipo: "gastos";
  porMascota: TotalPorClave[];
  porMes: TotalPorClave[];
  porAnio: TotalPorClave[];
  total: number;
  /** Aplicaciones consideradas sin costo registrado (se ignoran en los totales). */
  sinCosto: number;
  conCosto: number;
};

export type VeterinariaFila = TotalPorClave & { mascotas: string[] };

export type InformeVeterinarias = {
  tipo: "veterinarias";
  filas: VeterinariaFila[];
  total: number;
};

export type Informe =
  | InformeHistorial
  | InformeFaltantes
  | InformeProximas
  | InformeVencidas
  | InformeCumplimiento
  | InformeGastos
  | InformeVeterinarias;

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

// ------------------------------- Tablas ------------------------------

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

export type DocumentoTabular = {
  titulo: string;
  subtitulo: string;
  secciones: SeccionTabla[];
};

export const ETIQUETA_ESPECIE: Record<Especie, string> = { perro: "Perro", gato: "Gato" };
