/**
 * Textos y formatos compartidos por la página de reportes y los PDF.
 * Fecha y moneda se toman del kit de UI para que todo luzca igual.
 */
import { ESTILO_ESTADO, formatoFecha, formatoMoneda } from "@/components/ui";
import type { EstadoVacuna, FechaISO, FiltrosReporte, ItemEsquema } from "@/types/dominio";
import { metaInforme } from "./parametros";
import type { DatosInforme, DiasProximas, TipoInforme } from "./tipos";

export { formatoFecha, formatoMoneda };

export function textoEstado(estado: EstadoVacuna | null): string {
  return estado ? ESTILO_ESTADO[estado].etiqueta : "Reemplazada";
}

/** "Sin aplicar" · "Serie incompleta (1 de 3 dosis)" · "Refuerzo vencido". */
export function textoMotivo(item: ItemEsquema): string {
  switch (item.motivo) {
    case "sin_aplicar":
      return "Sin aplicar";
    case "serie_incompleta":
      return `Serie incompleta (${item.dosisAplicadas} de ${item.dosisRequeridas} dosis)`;
    case "refuerzo_vencido":
      return "Refuerzo vencido";
    default:
      return "";
  }
}

/** Días restantes legibles: "Hoy", "Mañana", "En 5 días", "Hace 3 días". */
export function textoDias(dias: number): string {
  if (dias === 0) return "Hoy";
  if (dias === 1) return "Mañana";
  if (dias === -1) return "Hace 1 día";
  return dias > 0 ? `En ${dias} días` : `Hace ${-dias} días`;
}

/** Edad legible a partir de semanas: "8 semanas", "5 meses", "1 año", "3 años". */
export function textoEdad(semanas: number): string {
  if (semanas < 16) return semanas === 1 ? "1 semana" : `${semanas} semanas`;
  const meses = Math.floor((semanas * 7) / 30.4375);
  if (meses < 24) return meses === 1 ? "1 mes" : `${meses} meses`;
  const anios = Math.floor(meses / 12);
  return `${anios} años`;
}

export function porcentaje(valor: number): string {
  return `${valor} %`;
}

/** Descripción en una línea de los filtros aplicados al informe (para el PDF y la página). */
export function describirFiltros(
  tab: TipoInforme,
  filtros: FiltrosReporte,
  dias: DiasProximas,
  datos: Pick<DatosInforme, "mascotas" | "catalogo">,
): string {
  const aplica = metaInforme(tab).filtros;
  const partes: string[] = [];
  if (aplica.mascota) {
    const m = datos.mascotas.find((x) => x.id === filtros.mascotaId);
    partes.push(`Mascota: ${m?.nombre ?? "todas"}`);
  }
  if (aplica.vacuna) {
    const v = datos.catalogo.find((x) => x.id === filtros.vacunaId);
    partes.push(`Vacuna: ${v ? v.nombre : "todas"}`);
  }
  if (aplica.fechas && (filtros.desde || filtros.hasta)) {
    const desde = filtros.desde ? formatoFecha(filtros.desde) : "el inicio";
    const hasta = filtros.hasta ? formatoFecha(filtros.hasta) : "hoy";
    partes.push(`Aplicadas desde ${desde} hasta ${hasta}`);
  }
  if (aplica.dias) partes.push(`Próximos ${dias} días`);
  return partes.join(" · ");
}

/**
 * Nombre de archivo seguro y legible: "carnet-nono-perez-2026-12-08.pdf".
 * Quita tildes/ñ, pasa a minúsculas y reemplaza lo demás por guiones.
 */
export function nombreArchivoPdf(prefijo: string, nombre: string, fecha: FechaISO): string {
  const slug = nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    // Tras colapsar a un solo guion, basta quitar uno por extremo (regex lineal, sin backtracking).
    .replace(/^-|-$/g, "");
  return [prefijo, slug, fecha].filter(Boolean).join("-") + ".pdf";
}

/** Encabezados HTTP para devolver un PDF descargable. */
export function encabezadosPdf(nombreArchivo: string): Record<string, string> {
  return {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${nombreArchivo}"`,
    "Cache-Control": "private, no-store",
  };
}
