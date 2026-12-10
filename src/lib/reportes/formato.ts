/**
 * Textos y formatos compartidos por la página de reportes y los PDF.
 * Fecha y moneda se toman del kit de UI para que todo luzca igual.
 */
import { ESTILO_ESTADO, formatoFecha, formatoMoneda } from "@/components/ui";
import type { EstadoVacuna, FechaISO, ItemEsquema } from "@/types/dominio";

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

/** "1 vacuna" / "3 vacunas". `plural` por defecto agrega "s". */
export function cantidad(n: number, singular: string, plural = `${singular}s`): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

/** "hace 1 día" / "hace 12 días" (para atrasos, n > 0). */
export function haceDias(n: number): string {
  return `hace ${cantidad(n, "día")}`;
}

/** Une con comas y "y": ["a", "b", "c"] → "a, b y c". */
export function unirConY(partes: string[]): string {
  if (partes.length <= 1) return partes.join("");
  return `${partes.slice(0, -1).join(", ")} y ${partes[partes.length - 1]}`;
}

/** Línea que describe qué incluye el reporte: "Todas las mascotas · Todo el historial". */
export function describirReporte(nombreMascota: string | undefined, etiquetaPeriodo: string): string {
  return `${nombreMascota ? `Solo ${nombreMascota}` : "Todas las mascotas"} · ${etiquetaPeriodo}`;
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
