/**
 * CONTRATO DE DOMINIO compartido por todos los módulos.
 * Fechas siempre como string ISO "YYYY-MM-DD" (sin hora).
 */
import type { CatalogoVacunaRow, MascotaRow, VacunaAplicadaRow } from "./database";

export type { Especie, SexoMascota } from "./database";
export type Mascota = MascotaRow;
export type CatalogoVacuna = CatalogoVacunaRow;
export type VacunaAplicada = VacunaAplicadaRow;

/** Fecha ISO "YYYY-MM-DD". */
export type FechaISO = string;

/** Estado de la ÚLTIMA aplicación de una vacuna para una mascota. */
export type EstadoVacuna = "al_dia" | "proxima" | "vencida";

/** Aplicación con nombres resueltos (resultado de JOIN), usada en UI y reportes. */
export type VacunaAplicadaDetalle = VacunaAplicada & {
  mascota_nombre: string;
  vacuna_nombre: string;
  /** true si la vacuna del catálogo es obligatoria (esencial). */
  vacuna_obligatoria: boolean;
};

/** Datos del catálogo que se necesitan para calcular la próxima fecha. */
export type ReglaRefuerzo = Pick<
  CatalogoVacuna,
  "dosis_iniciales" | "intervalo_inicial_semanas" | "intervalo_refuerzo_meses"
>;

// ------------------------------ Esquema ------------------------------

export type CategoriaEsquema =
  | "aplicada" // serie completa y vigente (no vencida)
  | "faltante" // obligatoria: sin aplicar, serie incompleta o refuerzo vencido
  | "opcional" // no obligatoria y no vigente
  | "pendiente_por_edad"; // la mascota aún no tiene la edad mínima

export type MotivoFaltante = "sin_aplicar" | "serie_incompleta" | "refuerzo_vencido";

export type ItemEsquema = {
  vacuna: CatalogoVacuna;
  categoria: CategoriaEsquema;
  /** Solo cuando categoria = "faltante". */
  motivo?: MotivoFaltante;
  dosisAplicadas: number;
  dosisRequeridas: number; // = dosis_iniciales
  ultimaAplicacion: VacunaAplicada | null;
  estado: EstadoVacuna | null; // estado de la última aplicación, si existe
};

export type ResultadoEsquema = {
  mascotaId: string;
  edadSemanas: number;
  items: ItemEsquema[];
  /** 0–100, entero. Obligatorias "aplicada" / obligatorias aplicables por edad. */
  porcentajeCumplimiento: number;
};

// ------------------------------ Reportes -----------------------------

export type FiltrosReporte = {
  mascotaId?: string;
  vacunaId?: string;
  desde?: FechaISO; // inclusive, sobre fecha_aplicacion
  hasta?: FechaISO; // inclusive, sobre fecha_aplicacion
};

export type VacunaConEstado = VacunaAplicadaDetalle & {
  estado: EstadoVacuna;
  /** proxima_fecha - hoy (negativo = días de atraso). */
  diasRestantes: number;
};

export type TotalPorClave = { clave: string; etiqueta: string; total: number };

export type ResumenDashboard = {
  totalMascotas: number;
  totalAplicadas: number;
  proximas: number; // estado "proxima"
  vencidas: number; // estado "vencida"
  alDia: number;
  gastoTotal: number;
};
