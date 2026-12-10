/**
 * Convierte el reporte por mascota y el carnet en texto ya formateado (PURO).
 * El PDF solo dibuja estas tablas; así todo el contenido queda probado aquí.
 */
import { DIAS_ALERTA } from "@/lib/dominio/estados";
import type { FechaISO, ItemEsquema } from "@/types/dominio";
import {
  cantidad,
  describirReporte,
  formatoFecha,
  formatoMoneda,
  porcentaje,
  textoDias,
  textoEdad,
  textoEstado,
  textoMotivo,
} from "./formato";
import type {
  DatosCarnet,
  DocumentoReporte,
  FilaHistorial,
  ReporteMascotas,
  ResumenMascota,
  SeccionTabla,
} from "./tipos";

const guion = (v: string | null | undefined) => (v && v.trim() ? v.trim() : "—");
const monedaONada = (v: number | null) => (v == null ? "—" : formatoMoneda(v));

const COLUMNAS_HISTORIAL = ["Fecha", "Vacuna", "Veterinario", "Lote", "Costo", "Próxima dosis", "Estado"];
const ANCHOS_HISTORIAL = [1.1, 1.9, 1.7, 0.9, 1, 1.3, 1.4];

function filaHistorial(f: FilaHistorial): string[] {
  return [
    formatoFecha(f.fecha_aplicacion),
    f.vacuna_nombre,
    guion(f.veterinario),
    guion(f.lote),
    monedaONada(f.costo),
    formatoFecha(f.proxima_fecha),
    textoEstado(f.estado),
  ];
}

function filasFaltantes(items: ItemEsquema[]): string[][] {
  return items.map((i) => [i.vacuna.nombre, i.vacuna.enfermedad_que_previene, textoMotivo(i)]);
}

const veterinaria = (v: string | null) => (v && v.trim() ? v.trim() : "Sin especificar");

/** "B/. 100.50 (2024: B/. 65.00 · 2025: B/. 35.50)"; sin desglose si hay un solo año. */
export function textoGasto(r: ResumenMascota): string {
  const desglose =
    r.gasto.porAnio.length > 1
      ? ` (${r.gasto.porAnio.map((t) => `${t.etiqueta}: ${formatoMoneda(t.total)}`).join(" · ")})`
      : "";
  const sinCosto = r.gasto.sinCosto > 0 ? `. ${cantidad(r.gasto.sinCosto, "vacuna")} sin costo registrado` : "";
  return `${formatoMoneda(r.gasto.total)}${desglose}${sinCosto}`;
}

/** Secciones de una mascota: qué hacer ahora, próximas e historial. */
export function seccionesMascota(r: ResumenMascota, etiquetaPeriodo: string): SeccionTabla[] {
  return [
    {
      titulo: "Qué hacer ahora",
      columnas: ["Vacuna", "Estado", "Qué pasa"],
      anchos: [1.6, 0.9, 3.5],
      filas: r.pendientes.map((p) => [
        p.vacunaNombre,
        p.tipo === "vencida" ? "Vencida" : "Sin aplicar",
        `${p.motivo} Protege contra: ${p.previene}.`,
      ]),
      vacio: "Nada pendiente por ahora.",
      pie: r.porEdad.length
        ? `Cuando tenga la edad: ${r.porEdad.map((e) => `${e.vacunaNombre} (desde ${e.desdeSemanas} semanas)`).join(", ")}.`
        : undefined,
    },
    {
      titulo: "Próximas dosis",
      columnas: ["Vacuna", "Dosis", "Fecha", "Cuándo", "Estado"],
      anchos: [2, 1.2, 1.1, 1.1, 1],
      filas: r.proximas.map((p) => [
        p.vacunaNombre,
        p.detalle ?? "—",
        formatoFecha(p.fecha),
        textoDias(p.diasRestantes),
        textoEstado(p.estado),
      ]),
      vacio: "No hay dosis programadas.",
    },
    {
      titulo: `Historial (${etiquetaPeriodo.toLowerCase()})`,
      columnas: ["Fecha", "Vacuna", "Veterinaria", "Costo"],
      anchos: [1, 2, 2, 1],
      filas: r.historial.map((f) => [
        formatoFecha(f.fecha_aplicacion),
        f.vacuna_nombre,
        veterinaria(f.veterinario),
        monedaONada(f.costo),
      ]),
      vacio: "Sin vacunas registradas en este período.",
    },
  ];
}

/** Documento PDF del reporte por mascota (todo el texto ya formateado). */
export function documentoReporte(reporte: ReporteMascotas): DocumentoReporte {
  const filtrada = reporte.mascotas.find((m) => m.mascota.id === reporte.mascotaId);
  const g = reporte.general;
  return {
    titulo: "Reporte de vacunación",
    subtitulo: describirReporte(filtrada?.mascota.nombre, reporte.etiquetaPeriodo),
    resumen: g.frase,
    indicadores: [
      ["Vencidas", String(g.vencidas)],
      ["Sin aplicar", String(g.sinAplicar)],
      [`Próximos ${DIAS_ALERTA} días`, String(g.proximas)],
      ["Gasto del período", formatoMoneda(g.gasto)],
    ],
    mascotas: reporte.mascotas.map((r) => ({
      nombre: r.mascota.nombre,
      linea: [r.especie, r.mascota.raza?.trim(), r.edad].filter(Boolean).join(" · "),
      proteccion:
        r.proteccion.nivel === "sin_esquema"
          ? `Protección: ${r.proteccion.frase}`
          : `Protección: ${porcentaje(r.proteccion.porcentaje)}. ${r.proteccion.frase}`,
      secciones: seccionesMascota(r, reporte.etiquetaPeriodo),
      gasto: `Gasto en vacunas: ${textoGasto(r)}`,
    })),
    generales: [
      {
        titulo: "Gasto por mes",
        columnas: ["Mes", "Total"],
        anchos: [3, 1],
        filas: reporte.gastoPorMes.map((t) => [t.etiqueta, formatoMoneda(t.total)]),
        vacio: "Sin costos registrados en este período.",
        pie: `Total: ${formatoMoneda(g.gasto)}`,
      },
      {
        titulo: "Dónde se vacunaron",
        columnas: ["Veterinaria", "Vacunas", "Mascotas"],
        anchos: [2, 1, 3],
        filas: reporte.veterinarias.map((v) => [v.etiqueta, String(v.total), v.mascotas.join(", ")]),
        vacio: "Sin vacunas registradas en este período.",
      },
    ],
  };
}

/** Datos de la mascota en pares etiqueta/valor (cabecera del carnet). */
export function fichaCarnet(c: DatosCarnet): [string, string][] {
  return [
    ["Nombre", c.mascota.nombre],
    ["Especie", c.especieEtiqueta],
    ["Raza", guion(c.mascota.raza)],
    ["Nacimiento", formatoFecha(c.mascota.fecha_nacimiento)],
    ["Edad", textoEdad(c.edadSemanas)],
    ["Peso", c.mascota.peso_kg == null ? "—" : `${c.mascota.peso_kg} kg`],
    ["Cumplimiento", porcentaje(c.porcentajeCumplimiento)],
    ["Gasto total", formatoMoneda(c.gastoTotal)],
  ];
}

/** Secciones del carnet: historial, próximas dosis y faltantes. */
export function seccionesCarnet(c: DatosCarnet): SeccionTabla[] {
  return [
    {
      titulo: "Historial de vacunación",
      columnas: COLUMNAS_HISTORIAL,
      anchos: ANCHOS_HISTORIAL,
      filas: c.historial.map(filaHistorial),
      vacio: "Aún no hay vacunas registradas.",
    },
    {
      titulo: "Próximas dosis",
      columnas: ["Vacuna", "Próxima dosis", "Faltan", "Estado"],
      anchos: [2, 1.2, 1.2, 1],
      filas: c.proximasDosis.map((p) => [
        p.vacuna_nombre,
        formatoFecha(p.proxima_fecha),
        textoDias(p.diasRestantes),
        textoEstado(p.estado),
      ]),
      vacio: "Sin próximas dosis.",
    },
    {
      titulo: "Vacunas obligatorias faltantes",
      columnas: ["Vacuna", "Previene", "Motivo"],
      anchos: [2, 2, 2],
      filas: [
        ...filasFaltantes(c.faltantes),
        ...c.pendientesPorEdad.map((i) => [
          i.vacuna.nombre,
          i.vacuna.enfermedad_que_previene,
          `Pendiente por edad (desde ${i.vacuna.edad_minima_semanas} semanas)`,
        ]),
      ],
      vacio: "Esquema obligatorio completo.",
    },
  ];
}

export function textoEmision(hoy: FechaISO): string {
  return `Emitido el ${formatoFecha(hoy)}`;
}
