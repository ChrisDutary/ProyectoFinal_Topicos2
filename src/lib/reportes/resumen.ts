/**
 * Reporte "una tarjeta por mascota" (PURO). A partir de los datos del usuario,
 * `hoy` y los parámetros (mascota y período) arma, para cada mascota:
 * protección (% del esquema obligatorio), qué hacer ahora, próximas dosis,
 * historial y gasto; más un resumen general en lenguaje natural.
 *
 * Reutiliza el dominio de A2: `evaluarEsquema`, `conEstado`, `ultimasAplicaciones`,
 * `ordenarPorProximaFecha`, `filtrarAplicaciones`, `gastoPorAnio`, `gastoPorMes`.
 * Lo usan la página /reportes y el PDF del reporte.
 */
import { evaluarEsquema } from "@/lib/dominio/esquema";
import {
  conEstado,
  DIAS_ALERTA,
  ordenarPorProximaFecha,
  ultimasAplicaciones,
} from "@/lib/dominio/estados";
import { diferenciaEnDias } from "@/lib/dominio/fechas";
import { filtrarAplicaciones, gastoPorAnio, gastoPorMes } from "@/lib/dominio/reportes";
import type { FechaISO, ItemEsquema, Mascota, TotalPorClave, VacunaAplicadaDetalle } from "@/types/dominio";
import { gastoUltimosMeses } from "./dashboard";
import { cantidad, formatoFecha, haceDias, textoEdad, unirConY } from "./formato";
import { cumplimientoDe, filasHistorial, mascotasOrdenadas, veterinariasDe } from "./informes";
import { etiquetaPeriodo, PERIODO_POR_DEFECTO, rangoDePeriodo } from "./parametros";
import {
  ETIQUETA_ESPECIE,
  type DatosInforme,
  type NivelProteccion,
  type Pendiente,
  type Periodo,
  type Proteccion,
  type ProximaDosis,
  type Rango,
  type ReporteMascotas,
  type ResumenGeneral,
  type ResumenMascota,
} from "./tipos";

const aCentavos = (v: number) => Math.round(v * 100) / 100;
const sumaTotales = (t: TotalPorClave[]) => aCentavos(t.reduce((s, x) => s + x.total, 0));

/** "Dosis 2 de 3" mientras la serie inicial no está completa; luego "Refuerzo". */
function detalleDosis(item: ItemEsquema): string {
  return item.dosisAplicadas < item.dosisRequeridas
    ? `Dosis ${item.dosisAplicadas + 1} de ${item.dosisRequeridas}`
    : "Refuerzo";
}

/** Explicación en palabras simples de por qué una vacuna está pendiente. */
function motivoPendiente(item: ItemEsquema, diasAtraso: number | null, fecha: FechaISO | null): string {
  if (diasAtraso == null || fecha == null) return "Aún no tiene esta vacuna.";
  const cuando = `desde el ${formatoFecha(fecha)} (${haceDias(diasAtraso)})`;
  if (!item.vacuna.obligatoria) {
    return `Venció ${haceDias(diasAtraso)}. Es opcional: pregunta a tu veterinario si la necesita.`;
  }
  return item.dosisAplicadas < item.dosisRequeridas
    ? `Le toca la dosis ${item.dosisAplicadas + 1} de ${item.dosisRequeridas} ${cuando}.`
    : `Le toca el refuerzo ${cuando}.`;
}

/**
 * Qué hacer ahora: obligatorias sin aplicar y cualquier vacuna cuya última dosis
 * venció (obligatoria u opcional). Una serie incompleta cuya siguiente dosis aún
 * no vence NO es urgente: aparece en "próximas" como "Dosis n de m".
 * Orden: vencidas (más atrasadas primero), luego sin aplicar; obligatorias antes.
 */
export function pendientesDe(items: ItemEsquema[], hoy: FechaISO): Pendiente[] {
  const lista: Pendiente[] = [];
  for (const item of items) {
    const vencida = item.estado === "vencida" && item.ultimaAplicacion != null;
    const sinAplicar = item.categoria === "faltante" && item.motivo === "sin_aplicar";
    if (!vencida && !sinAplicar) continue;
    const fecha = vencida ? item.ultimaAplicacion!.proxima_fecha : null;
    const diasAtraso = fecha ? -diferenciaEnDias(hoy, fecha) : null;
    lista.push({
      vacunaId: item.vacuna.id,
      vacunaNombre: item.vacuna.nombre,
      previene: item.vacuna.enfermedad_que_previene,
      obligatoria: item.vacuna.obligatoria,
      tipo: vencida ? "vencida" : "sin_aplicar",
      motivo: motivoPendiente(item, diasAtraso, fecha),
      diasAtraso,
    });
  }
  return lista.sort(
    (a, b) =>
      Number(b.tipo === "vencida") - Number(a.tipo === "vencida") ||
      Number(b.obligatoria) - Number(a.obligatoria) ||
      (b.diasAtraso ?? 0) - (a.diasAtraso ?? 0) ||
      a.vacunaNombre.localeCompare(b.vacunaNombre, "es"),
  );
}

/** Frase y nivel de protección a partir del cumplimiento del esquema obligatorio. */
export function proteccionDe(
  c: { porcentaje: number; cumplidas: number; aplicables: number; faltantes: number },
  hayPendientesPorEdad: boolean,
): Proteccion {
  let nivel: NivelProteccion;
  let frase: string;
  if (c.aplicables === 0) {
    nivel = "sin_esquema";
    frase = hayPendientesPorEdad
      ? "Aún es muy joven para sus vacunas esenciales."
      : "No hay vacunas esenciales registradas para su especie.";
  } else if (c.faltantes === 0) {
    nivel = "completa";
    frase = "Tiene todas sus vacunas esenciales al día.";
  } else {
    nivel = c.porcentaje >= 50 ? "parcial" : "baja";
    frase =
      c.faltantes === 1
        ? "Le falta 1 vacuna esencial."
        : `Le faltan ${c.faltantes} vacunas esenciales.`;
  }
  const { porcentaje, cumplidas, aplicables, faltantes } = c;
  return { porcentaje, cumplidas, aplicables, faltantes, nivel, frase };
}

/** Próximas dosis: última aplicación de cada vacuna con fecha de hoy en adelante. */
function proximasDe(propias: VacunaAplicadaDetalle[], items: ItemEsquema[], hoy: FechaISO): ProximaDosis[] {
  const porVacuna = new Map(items.map((i) => [i.vacuna.id, i]));
  return ordenarPorProximaFecha(conEstado(ultimasAplicaciones(propias), hoy))
    .filter((ap) => ap.diasRestantes >= 0)
    .map((ap) => {
      const item = porVacuna.get(ap.vacuna_id);
      return {
        aplicacionId: ap.id,
        vacunaId: ap.vacuna_id,
        vacunaNombre: ap.vacuna_nombre,
        fecha: ap.proxima_fecha,
        diasRestantes: ap.diasRestantes,
        estado: ap.estado,
        detalle: item ? detalleDosis(item) : null,
      };
    });
}

/** Tarjeta de UNA mascota. El período solo afecta historial y gasto. */
export function resumenDeMascota(
  datos: DatosInforme,
  mascota: Mascota,
  hoy: FechaISO,
  rango: Rango,
): ResumenMascota {
  const propias = datos.aplicaciones.filter((ap) => ap.mascota_id === mascota.id);
  const esquema = evaluarEsquema({ mascota, catalogo: datos.catalogo, aplicadas: propias, hoy });
  const porEdad = esquema.items
    .filter((i) => i.categoria === "pendiente_por_edad")
    .map((i) => ({ vacunaNombre: i.vacuna.nombre, desdeSemanas: i.vacuna.edad_minima_semanas }));
  const enPeriodo = filtrarAplicaciones(propias, rango);
  const porAnio = gastoPorAnio(enPeriodo);

  return {
    mascota,
    especie: ETIQUETA_ESPECIE[mascota.especie],
    edad: textoEdad(esquema.edadSemanas),
    proteccion: proteccionDe(cumplimientoDe(mascota, esquema), porEdad.length > 0),
    pendientes: pendientesDe(esquema.items, hoy),
    porEdad,
    proximas: proximasDe(propias, esquema.items, hoy),
    historial: filasHistorial(enPeriodo, propias, hoy),
    gasto: {
      total: sumaTotales(porAnio),
      porAnio,
      sinCosto: enPeriodo.filter((ap) => ap.costo == null).length,
    },
  };
}

/** Resumen general en una o dos frases cortas. */
export function fraseResumen(g: Omit<ResumenGeneral, "frase">, nombreFiltrada?: string): string {
  const intro = nombreFiltrada
    ? `Mostrando solo a ${nombreFiltrada}.`
    : `Tienes ${cantidad(g.mascotas, "mascota")}.`;
  const partes: string[] = [];
  if (g.vencidas > 0) partes.push(cantidad(g.vencidas, "vacuna vencida", "vacunas vencidas"));
  if (g.sinAplicar > 0) {
    partes.push(cantidad(g.sinAplicar, "vacuna esencial sin aplicar", "vacunas esenciales sin aplicar"));
  }
  if (g.proximas > 0) {
    partes.push(`${cantidad(g.proximas, "que toca", "que tocan")} en los próximos ${DIAS_ALERTA} días`);
  }
  const detalle =
    partes.length === 0
      ? "Todo está al día: no hay vacunas vencidas ni pendientes."
      : `${unirConY(partes)}.`;
  return `${intro} ${detalle}`;
}

/** Hasta 12 meses seguidos (con ceros) que terminan al final del período. */
function mesesDelGrafico(aplicaciones: VacunaAplicadaDetalle[], rango: Rango, hoy: FechaISO): TotalPorClave[] {
  const fin = rango.hasta && rango.hasta < hoy ? rango.hasta : hoy;
  const inicio = rango.desde ?? aplicaciones.reduce<FechaISO | null>(
    (min, ap) => (min == null || ap.fecha_aplicacion < min ? ap.fecha_aplicacion : min),
    null,
  );
  if (!inicio || inicio > fin) return [];
  const meses =
    (Number(fin.slice(0, 4)) - Number(inicio.slice(0, 4))) * 12 +
    Number(fin.slice(5, 7)) -
    Number(inicio.slice(5, 7)) +
    1;
  return gastoUltimosMeses(aplicaciones, fin, Math.min(12, meses));
}

/**
 * Construye el reporte completo. Si `mascotaId` no existe en los datos se
 * ignora (se muestran todas).
 */
export function construirReporteMascotas(
  datos: DatosInforme,
  hoy: FechaISO,
  parametros: { mascotaId?: string; periodo?: Periodo } = {},
): ReporteMascotas {
  const periodo = parametros.periodo ?? PERIODO_POR_DEFECTO;
  const rango = rangoDePeriodo(periodo, hoy);
  const filtrada = datos.mascotas.find((m) => m.id === parametros.mascotaId);
  const mascotas = mascotasOrdenadas(datos, filtrada?.id).map((m) => resumenDeMascota(datos, m, hoy, rango));

  const ids = new Set(mascotas.map((m) => m.mascota.id));
  const aplicacionesPeriodo = filtrarAplicaciones(
    datos.aplicaciones.filter((ap) => ids.has(ap.mascota_id)),
    rango,
  );
  const porMes = gastoPorMes(aplicacionesPeriodo);

  const contar = (f: (m: ResumenMascota) => number) => mascotas.reduce((s, m) => s + f(m), 0);
  const base = {
    mascotas: mascotas.length,
    vencidas: contar((m) => m.pendientes.filter((p) => p.tipo === "vencida").length),
    sinAplicar: contar((m) => m.pendientes.filter((p) => p.tipo === "sin_aplicar").length),
    proximas: contar((m) => m.proximas.filter((p) => p.estado === "proxima").length),
    gasto: sumaTotales(porMes),
  };

  const reporte: ReporteMascotas = {
    hoy,
    periodo,
    etiquetaPeriodo: etiquetaPeriodo(periodo, hoy),
    rango,
    mascotas,
    general: { ...base, frase: fraseResumen(base, filtrada?.nombre) },
    gastoPorMes: porMes,
    gastoMensual: mesesDelGrafico(aplicacionesPeriodo, rango, hoy),
    veterinarias: veterinariasDe(aplicacionesPeriodo),
    aplicacionesPeriodo: aplicacionesPeriodo.length,
  };
  if (filtrada) reporte.mascotaId = filtrada.id;
  return reporte;
}
