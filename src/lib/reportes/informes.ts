/**
 * Construcción de los informes a partir de los datos crudos del usuario.
 * Módulo PURO: reutiliza el dominio de A2 (estados, esquema, reportes) y solo
 * agrega agrupación/orden para presentar. Lo usan la página /reportes y el PDF.
 */
import { evaluarEsquema } from "@/lib/dominio/esquema";
import { conEstado, ultimasAplicaciones } from "@/lib/dominio/estados";
import {
  filtrarAplicaciones,
  gastoPorAnio,
  gastoPorMascota,
  gastoPorMes,
  proximasEnDias,
  SIN_VETERINARIO,
  vacunasPorVeterinaria,
  vencidas,
} from "@/lib/dominio/reportes";
import type {
  FechaISO,
  FiltrosReporte,
  Mascota,
  ResultadoEsquema,
  VacunaAplicadaDetalle,
} from "@/types/dominio";
import { metaInforme } from "./parametros";
import type {
  CumplimientoMascota,
  DatosInforme,
  DiasProximas,
  FaltantesMascota,
  FilaHistorial,
  Informe,
  InformeCumplimiento,
  InformeFaltantes,
  InformeGastos,
  InformeHistorial,
  InformeProximas,
  InformeVencidas,
  InformeVeterinarias,
  MascotaResumen,
  TipoInforme,
} from "./tipos";

const compararTexto = (a: string, b: string) => a.localeCompare(b, "es");

function resumenMascota(m: Pick<Mascota, "id" | "nombre" | "especie">): MascotaResumen {
  return { id: m.id, nombre: m.nombre, especie: m.especie };
}

function mascotasOrdenadas(datos: DatosInforme, mascotaId?: string): Mascota[] {
  return datos.mascotas
    .filter((m) => !mascotaId || m.id === mascotaId)
    .sort((a, b) => compararTexto(a.nombre, b.nombre));
}

/** Deja solo los filtros que aplican al informe (los demás se ignoran). */
export function filtrosDeInforme(tab: TipoInforme, filtros: FiltrosReporte): FiltrosReporte {
  const aplica = metaInforme(tab).filtros;
  const salida: FiltrosReporte = {};
  if (aplica.mascota && filtros.mascotaId) salida.mascotaId = filtros.mascotaId;
  if (aplica.vacuna && filtros.vacunaId) salida.vacunaId = filtros.vacunaId;
  if (aplica.fechas && filtros.desde) salida.desde = filtros.desde;
  if (aplica.fechas && filtros.hasta) salida.hasta = filtros.hasta;
  return salida;
}

/**
 * Agrega estado a cada aplicación. Solo la ÚLTIMA dosis de cada (mascota, vacuna)
 * —calculada sobre `todas`, no sobre el subconjunto filtrado— tiene estado; las
 * anteriores quedan con estado null ("reemplazada").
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

/** 1. Historial de vacunación agrupado por mascota (fecha desc). */
export function informeHistorial(
  datos: DatosInforme,
  filtros: FiltrosReporte,
  hoy: FechaISO,
): InformeHistorial {
  const f = filtrosDeInforme("historial", filtros);
  const filas = filasHistorial(filtrarAplicaciones(datos.aplicaciones, f), datos.aplicaciones, hoy);
  const grupos = mascotasOrdenadas(datos, f.mascotaId)
    .map((m) => ({ mascota: resumenMascota(m), filas: filas.filter((x) => x.mascota_id === m.id) }))
    .filter((g) => g.filas.length > 0);
  return { tipo: "historial", grupos, total: filas.length };
}

function esquemaDe(datos: DatosInforme, mascota: Mascota, hoy: FechaISO): ResultadoEsquema {
  return evaluarEsquema({ mascota, catalogo: datos.catalogo, aplicadas: datos.aplicaciones, hoy });
}

/** 2. Vacunas faltantes (y pendientes por edad) por mascota, con `evaluarEsquema`. */
export function informeFaltantes(
  datos: DatosInforme,
  filtros: FiltrosReporte,
  hoy: FechaISO,
): InformeFaltantes {
  const f = filtrosDeInforme("faltantes", filtros);
  const mascotas: FaltantesMascota[] = mascotasOrdenadas(datos, f.mascotaId).map((m) => {
    const esquema = esquemaDe(datos, m, hoy);
    const items = esquema.items.filter((i) => !f.vacunaId || i.vacuna.id === f.vacunaId);
    return {
      mascota: resumenMascota(m),
      edadSemanas: esquema.edadSemanas,
      porcentajeCumplimiento: esquema.porcentajeCumplimiento,
      faltantes: items.filter((i) => i.categoria === "faltante"),
      pendientesPorEdad: items.filter((i) => i.categoria === "pendiente_por_edad"),
    };
  });
  const totalFaltantes = mascotas.reduce((s, m) => s + m.faltantes.length, 0);
  return { tipo: "faltantes", mascotas, totalFaltantes };
}

/** 3. Próximas dosis en 30/60/90 días (todas las mascotas o la filtrada). */
export function informeProximas(
  datos: DatosInforme,
  filtros: FiltrosReporte,
  hoy: FechaISO,
  dias: DiasProximas,
): InformeProximas {
  const f = filtrosDeInforme("proximas", filtros);
  return { tipo: "proximas", dias, filas: proximasEnDias(filtrarAplicaciones(datos.aplicaciones, f), hoy, dias) };
}

/**
 * Últimas aplicaciones de cada (mascota, vacuna) que cumplen mascota/vacuna y cuya
 * fecha de aplicación cae en el rango. El rango se aplica DESPUÉS de elegir la
 * última dosis, para no confundir una dosis vieja con la vigente.
 */
function ultimasFiltradas(aplicaciones: VacunaAplicadaDetalle[], f: FiltrosReporte) {
  const porMascotaVacuna = filtrarAplicaciones(aplicaciones, {
    mascotaId: f.mascotaId,
    vacunaId: f.vacunaId,
  });
  return filtrarAplicaciones(ultimasAplicaciones(porMascotaVacuna), { desde: f.desde, hasta: f.hasta });
}

/** 4. Vencidas con días de atraso (más atrasadas primero). */
export function informeVencidas(
  datos: DatosInforme,
  filtros: FiltrosReporte,
  hoy: FechaISO,
): InformeVencidas {
  const f = filtrosDeInforme("vencidas", filtros);
  const filas = vencidas(ultimasFiltradas(datos.aplicaciones, f), hoy).map((ap) => ({
    ...ap,
    diasAtraso: -ap.diasRestantes,
  }));
  return { tipo: "vencidas", filas };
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

/** 5. % de cumplimiento por mascota (+ promedio). */
export function informeCumplimiento(
  datos: DatosInforme,
  filtros: FiltrosReporte,
  hoy: FechaISO,
): InformeCumplimiento {
  const f = filtrosDeInforme("cumplimiento", filtros);
  const mascotas = cumplimientoPorMascota(datos, hoy, f.mascotaId);
  const promedio =
    mascotas.length === 0
      ? null
      : Math.round(mascotas.reduce((s, m) => s + m.porcentaje, 0) / mascotas.length);
  return { tipo: "cumplimiento", mascotas, promedio };
}

const aCentavos = (v: number) => Math.round(v * 100) / 100;

/** 6. Gasto por mascota, por mes y por año (todo el historial filtrado). */
export function informeGastos(datos: DatosInforme, filtros: FiltrosReporte): InformeGastos {
  const f = filtrosDeInforme("gastos", filtros);
  const aps = filtrarAplicaciones(datos.aplicaciones, f);
  const porAnio = gastoPorAnio(aps);
  const conCosto = aps.filter((ap) => ap.costo != null).length;
  return {
    tipo: "gastos",
    porMascota: gastoPorMascota(aps),
    porMes: gastoPorMes(aps),
    porAnio,
    total: aCentavos(porAnio.reduce((s, t) => s + t.total, 0)),
    conCosto,
    sinCosto: aps.length - conCosto,
  };
}

/** 7. Vacunas por veterinaria, con las mascotas atendidas en cada una. */
export function informeVeterinarias(
  datos: DatosInforme,
  filtros: FiltrosReporte,
): InformeVeterinarias {
  const f = filtrosDeInforme("veterinarias", filtros);
  const aps = filtrarAplicaciones(datos.aplicaciones, f);
  const mascotasPorVet = new Map<string, Set<string>>();
  for (const ap of aps) {
    // Misma normalización que vacunasPorVeterinaria (dominio).
    const clave = ap.veterinario?.trim() || SIN_VETERINARIO;
    const set = mascotasPorVet.get(clave) ?? new Set<string>();
    set.add(ap.mascota_nombre);
    mascotasPorVet.set(clave, set);
  }
  const filas = vacunasPorVeterinaria(aps).map((t) => ({
    ...t,
    mascotas: [...(mascotasPorVet.get(t.clave) ?? [])].sort(compararTexto),
  }));
  return { tipo: "veterinarias", filas, total: aps.length };
}

/** Construye el informe de la pestaña indicada. */
export function construirInforme(
  tab: TipoInforme,
  datos: DatosInforme,
  filtros: FiltrosReporte,
  hoy: FechaISO,
  dias: DiasProximas,
): Informe {
  switch (tab) {
    case "historial":
      return informeHistorial(datos, filtros, hoy);
    case "faltantes":
      return informeFaltantes(datos, filtros, hoy);
    case "proximas":
      return informeProximas(datos, filtros, hoy, dias);
    case "vencidas":
      return informeVencidas(datos, filtros, hoy);
    case "cumplimiento":
      return informeCumplimiento(datos, filtros, hoy);
    case "gastos":
      return informeGastos(datos, filtros);
    case "veterinarias":
      return informeVeterinarias(datos, filtros);
  }
}

/** true si el informe no tiene nada que mostrar (para el mensaje "Sin resultados"). */
export function informeVacio(informe: Informe): boolean {
  switch (informe.tipo) {
    case "historial":
      return informe.total === 0;
    case "faltantes":
    case "cumplimiento":
      return informe.mascotas.length === 0;
    case "proximas":
    case "vencidas":
    case "veterinarias":
      return informe.filas.length === 0;
    case "gastos":
      return informe.conCosto === 0;
  }
}
