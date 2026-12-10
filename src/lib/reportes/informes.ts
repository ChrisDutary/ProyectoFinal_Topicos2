/**
 * Piezas compartidas por el reporte por mascota, el dashboard y el carnet (PURO).
 * Reutiliza el dominio de A2 (estados y esquema).
 */
import { evaluarEsquema } from "@/lib/dominio/esquema";
import { conEstado, ultimasAplicaciones } from "@/lib/dominio/estados";
import { SIN_VETERINARIO, vacunasPorVeterinaria } from "@/lib/dominio/reportes";
import type { FechaISO, Mascota, ResultadoEsquema, VacunaAplicadaDetalle } from "@/types/dominio";
import type {
  CumplimientoMascota,
  DatosInforme,
  FilaHistorial,
  MascotaResumen,
  VeterinariaFila,
} from "./tipos";

export const compararTexto = (a: string, b: string) => a.localeCompare(b, "es");

export function resumenMascota(m: Pick<Mascota, "id" | "nombre" | "especie">): MascotaResumen {
  return { id: m.id, nombre: m.nombre, especie: m.especie };
}

/** Mascotas en orden alfabético (opcionalmente solo una). */
export function mascotasOrdenadas(datos: DatosInforme, mascotaId?: string): Mascota[] {
  return datos.mascotas
    .filter((m) => !mascotaId || m.id === mascotaId)
    .sort((a, b) => compararTexto(a.nombre, b.nombre));
}

/**
 * Agrega estado a cada aplicación. Solo la ÚLTIMA dosis de cada (mascota, vacuna)
 * —calculada sobre `todas`, no sobre el subconjunto filtrado— tiene estado; las
 * anteriores quedan con estado null ("reemplazada"). Orden: fecha desc.
 */
export function filasHistorial(
  aplicaciones: VacunaAplicadaDetalle[],
  todas: VacunaAplicadaDetalle[],
  hoy: FechaISO,
): FilaHistorial[] {
  const ultimas = new Set(ultimasAplicaciones(todas).map((ap) => ap.id));
  return conEstado(aplicaciones, hoy)
    .map((ap) =>
      ultimas.has(ap.id) ? ap : { ...ap, estado: null, diasRestantes: null },
    )
    .sort(
      (a, b) =>
        compararTexto(b.fecha_aplicacion, a.fecha_aplicacion) ||
        compararTexto(a.vacuna_nombre, b.vacuna_nombre),
    );
}

export function esquemaDe(datos: DatosInforme, mascota: Mascota, hoy: FechaISO): ResultadoEsquema {
  return evaluarEsquema({ mascota, catalogo: datos.catalogo, aplicadas: datos.aplicaciones, hoy });
}

/** Cumplimiento de una mascota a partir de su esquema evaluado. */
export function cumplimientoDe(mascota: Mascota, esquema: ResultadoEsquema): CumplimientoMascota {
  const obligatorias = esquema.items.filter(
    (i) => i.vacuna.obligatoria && i.categoria !== "pendiente_por_edad",
  );
  return {
    mascota: resumenMascota(mascota),
    porcentaje: esquema.porcentajeCumplimiento,
    cumplidas: obligatorias.filter((i) => i.categoria === "aplicada").length,
    aplicables: obligatorias.length,
    faltantes: obligatorias.filter((i) => i.categoria === "faltante").length,
  };
}

/** Cumplimiento de todas las mascotas (orden por nombre). */
export function cumplimientoPorMascota(
  datos: DatosInforme,
  hoy: FechaISO,
  mascotaId?: string,
): CumplimientoMascota[] {
  return mascotasOrdenadas(datos, mascotaId).map((m) => cumplimientoDe(m, esquemaDe(datos, m, hoy)));
}

/** Vacunas por veterinaria (`vacunasPorVeterinaria`) + mascotas atendidas en cada una. */
export function veterinariasDe(aplicaciones: VacunaAplicadaDetalle[]): VeterinariaFila[] {
  const mascotasPorVet = new Map<string, Set<string>>();
  for (const ap of aplicaciones) {
    // Misma normalización que vacunasPorVeterinaria (dominio).
    const clave = ap.veterinario?.trim() || SIN_VETERINARIO;
    const set = mascotasPorVet.get(clave) ?? new Set<string>();
    set.add(ap.mascota_nombre);
    mascotasPorVet.set(clave, set);
  }
  return vacunasPorVeterinaria(aplicaciones).map((t) => ({
    ...t,
    mascotas: [...(mascotasPorVet.get(t.clave) ?? [])].sort(compararTexto),
  }));
}
