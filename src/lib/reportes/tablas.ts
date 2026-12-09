/**
 * Convierte informes y carnet en tablas de texto ya formateado (PURO).
 * El PDF solo dibuja estas tablas; así todo el contenido queda probado aquí.
 */
import type { FechaISO, ItemEsquema } from "@/types/dominio";
import {
  formatoFecha,
  formatoMoneda,
  porcentaje,
  textoDias,
  textoEdad,
  textoEstado,
  textoMotivo,
} from "./formato";
import { metaInforme } from "./parametros";
import { ETIQUETA_ESPECIE, type DatosCarnet, type DocumentoTabular, type FilaHistorial, type Informe, type SeccionTabla } from "./tipos";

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

/** Secciones de tabla para cualquier informe. */
export function seccionesDeInforme(informe: Informe): SeccionTabla[] {
  switch (informe.tipo) {
    case "historial":
      if (informe.grupos.length === 0) {
        return [{ titulo: "Historial", columnas: COLUMNAS_HISTORIAL, filas: [], vacio: "Sin resultados." }];
      }
      return informe.grupos.map((g) => ({
        titulo: g.mascota.nombre,
        columnas: COLUMNAS_HISTORIAL,
        anchos: ANCHOS_HISTORIAL,
        filas: g.filas.map(filaHistorial),
        vacio: "Sin aplicaciones.",
        pie: `${g.filas.length} aplicación(es)`,
      }));

    case "faltantes":
      if (informe.mascotas.length === 0) {
        return [{ titulo: "Faltantes", columnas: ["Vacuna"], filas: [], vacio: "Sin resultados." }];
      }
      return informe.mascotas.map((m) => ({
        titulo: `${m.mascota.nombre} · cumplimiento ${porcentaje(m.porcentajeCumplimiento)}`,
        columnas: ["Vacuna", "Previene", "Motivo"],
        anchos: [2, 2, 2],
        filas: [
          ...filasFaltantes(m.faltantes),
          ...m.pendientesPorEdad.map((i) => [
            i.vacuna.nombre,
            i.vacuna.enfermedad_que_previene,
            `Pendiente por edad (desde ${i.vacuna.edad_minima_semanas} semanas)`,
          ]),
        ],
        vacio: "Esquema obligatorio completo.",
      }));

    case "proximas":
      return [
        {
          titulo: `Próximas dosis en ${informe.dias} días`,
          columnas: ["Fecha", "Mascota", "Vacuna", "Faltan", "Estado"],
          anchos: [1.2, 1.6, 2, 1.2, 1],
          filas: informe.filas.map((f) => [
            formatoFecha(f.proxima_fecha),
            f.mascota_nombre,
            f.vacuna_nombre,
            textoDias(f.diasRestantes),
            textoEstado(f.estado),
          ]),
          vacio: "No hay dosis en este periodo.",
        },
      ];

    case "vencidas":
      return [
        {
          titulo: "Vacunas vencidas",
          columnas: ["Debía aplicarse", "Mascota", "Vacuna", "Días de atraso", "Última dosis"],
          anchos: [1.3, 1.6, 2, 1.2, 1.3],
          filas: informe.filas.map((f) => [
            formatoFecha(f.proxima_fecha),
            f.mascota_nombre,
            f.vacuna_nombre,
            String(f.diasAtraso),
            formatoFecha(f.fecha_aplicacion),
          ]),
          vacio: "No hay vacunas vencidas.",
        },
      ];

    case "cumplimiento":
      return [
        {
          titulo: "Cumplimiento del esquema obligatorio",
          columnas: ["Mascota", "Especie", "Al día", "Aplicables", "Faltantes", "Cumplimiento"],
          anchos: [2, 1, 1, 1, 1, 1.2],
          filas: informe.mascotas.map((m) => [
            m.mascota.nombre,
            ETIQUETA_ESPECIE[m.mascota.especie],
            String(m.cumplidas),
            String(m.aplicables),
            String(m.faltantes),
            porcentaje(m.porcentaje),
          ]),
          vacio: "Sin resultados.",
          pie: informe.promedio == null ? undefined : `Promedio: ${porcentaje(informe.promedio)}`,
        },
      ];

    case "gastos": {
      const tabla = (titulo: string, columna: string, filas: { etiqueta: string; total: number }[]) => ({
        titulo,
        columnas: [columna, "Total"],
        anchos: [3, 1],
        filas: filas.map((t) => [t.etiqueta, formatoMoneda(t.total)]),
        vacio: "Sin costos registrados.",
      });
      const nota =
        informe.sinCosto > 0 ? ` (${informe.sinCosto} aplicación(es) sin costo no se suman)` : "";
      return [
        { ...tabla("Gasto por mascota", "Mascota", informe.porMascota), pie: `Total: ${formatoMoneda(informe.total)}${nota}` },
        tabla("Gasto por mes", "Mes", informe.porMes),
        tabla("Gasto por año", "Año", informe.porAnio),
      ];
    }

    case "veterinarias":
      return [
        {
          titulo: "Vacunas por veterinaria",
          columnas: ["Veterinaria / clínica", "Vacunas", "Mascotas"],
          anchos: [2, 1, 3],
          filas: informe.filas.map((f) => [f.etiqueta, String(f.total), f.mascotas.join(", ")]),
          vacio: "Sin resultados.",
          pie: `Total: ${informe.total} aplicación(es)`,
        },
      ];
  }
}

/** Documento tabular de un informe, con título y descripción de filtros. */
export function documentoDeInforme(informe: Informe, descripcionFiltros: string): DocumentoTabular {
  const meta = metaInforme(informe.tipo);
  return {
    titulo: `Informe: ${meta.titulo}`,
    subtitulo: descripcionFiltros || meta.descripcion,
    secciones: seccionesDeInforme(informe),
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
