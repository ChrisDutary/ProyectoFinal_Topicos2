/**
 * Validación de los filtros de reportes (normalmente vienen de searchParams).
 * Módulo PURO.
 */
import { z } from "zod";
import type { FiltrosReporte } from "@/types/dominio";
import { erroresPorCampo, type ErroresCampo } from "./comun";

/** Toma el primer valor si viene un arreglo (searchParams repetidos) y vacío → undefined. */
function normalizar(valor: unknown): unknown {
  const v = Array.isArray(valor) ? valor[0] : valor;
  if (v === null || v === undefined) return undefined;
  if (typeof v === "string") {
    const t = v.trim();
    return t === "" ? undefined : t;
  }
  return v;
}

const uuidOpcional = (mensaje: string) =>
  z.preprocess(normalizar, z.uuid({ error: mensaje }).optional());
const fechaOpcional = (mensaje: string) =>
  z.preprocess(normalizar, z.iso.date({ error: mensaje }).optional());

const campos = {
  mascotaId: uuidOpcional("Mascota inválida."),
  vacunaId: uuidOpcional("Vacuna inválida."),
  desde: fechaOpcional("La fecha 'desde' no es válida (AAAA-MM-DD)."),
  hasta: fechaOpcional("La fecha 'hasta' no es válida (AAAA-MM-DD)."),
};

export const esquemaFiltrosReporte = z.object(campos).refine(
  (f) => !f.desde || !f.hasta || f.desde <= f.hasta,
  { error: "La fecha 'desde' no puede ser posterior a 'hasta'.", path: ["hasta"] },
);

export type EntradaFiltros = Partial<Record<keyof FiltrosReporte, unknown>>;

/**
 * Parsea filtros de forma tolerante: los campos inválidos se descartan
 * (y se informan en `errores`) en lugar de anular todo el reporte.
 * Si desde > hasta se descarta `hasta`.
 */
export function parsearFiltrosReporte(entrada: EntradaFiltros): {
  filtros: FiltrosReporte;
  errores?: ErroresCampo;
} {
  const completo = esquemaFiltrosReporte.safeParse(entrada);
  if (completo.success) return { filtros: quitarIndefinidos(completo.data) };

  const filtros: FiltrosReporte = {};
  for (const clave of Object.keys(campos) as (keyof typeof campos)[]) {
    const r = campos[clave].safeParse(entrada[clave]);
    if (r.success && r.data !== undefined) filtros[clave] = r.data;
  }
  if (filtros.desde && filtros.hasta && filtros.desde > filtros.hasta) delete filtros.hasta;
  return { filtros, errores: erroresPorCampo(completo.error) };
}

function quitarIndefinidos(f: FiltrosReporte): FiltrosReporte {
  const salida: FiltrosReporte = {};
  if (f.mascotaId) salida.mascotaId = f.mascotaId;
  if (f.vacunaId) salida.vacunaId = f.vacunaId;
  if (f.desde) salida.desde = f.desde;
  if (f.hasta) salida.hasta = f.hasta;
  return salida;
}
