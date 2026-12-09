import "server-only";
import { requireUserId } from "@/lib/auth";
import { calcularProximaFecha, recalcularSerie } from "@/lib/dominio/fechas";
import { getSupabase } from "@/lib/supabase/servidor";
import { esUuid } from "@/lib/validacion/comun";
import type { DatosVacuna } from "@/lib/validacion/vacunas";
import type {
  CatalogoVacuna,
  Mascota,
  ReglaRefuerzo,
  VacunaAplicada,
  VacunaAplicadaDetalle,
} from "@/types/dominio";
import { ErrorNegocio, ErrorNoEncontrado, errorInterno } from "./errores";

/** SELECT con JOIN a mascotas y catálogo (relaciones many-to-one → objeto). */
const SELECT_DETALLE =
  "*, mascota:mascotas(nombre), vacuna:catalogo_vacunas(nombre, obligatoria)" as const;

type FilaConJoin = VacunaAplicada & {
  mascota: { nombre: string } | null;
  vacuna: { nombre: string; obligatoria: boolean } | null;
};

function aDetalle(fila: FilaConJoin): VacunaAplicadaDetalle {
  const { mascota, vacuna, ...resto } = fila;
  return {
    ...resto,
    mascota_nombre: mascota?.nombre ?? "",
    vacuna_nombre: vacuna?.nombre ?? "",
    vacuna_obligatoria: vacuna?.obligatoria ?? false,
  };
}

// ------------------------------ Lectura ------------------------------

/** Aplicaciones de una mascota del usuario (más recientes primero). */
export async function listarVacunasDeMascota(mascotaId: string): Promise<VacunaAplicadaDetalle[]> {
  const userId = await requireUserId();
  if (!esUuid(mascotaId)) return [];
  const { data, error } = await getSupabase()
    .from("vacunas_aplicadas")
    .select(SELECT_DETALLE)
    .eq("user_id", userId)
    .eq("mascota_id", mascotaId)
    .order("fecha_aplicacion", { ascending: false });
  if (error) throw errorInterno("vacunas.listarPorMascota", error);
  return (data as unknown as FilaConJoin[]).map(aDetalle);
}

/** Todas las aplicaciones del usuario con nombres resueltos (más recientes primero). */
export async function listarVacunasUsuario(): Promise<VacunaAplicadaDetalle[]> {
  const userId = await requireUserId();
  const { data, error } = await getSupabase()
    .from("vacunas_aplicadas")
    .select(SELECT_DETALLE)
    .eq("user_id", userId)
    .order("fecha_aplicacion", { ascending: false });
  if (error) throw errorInterno("vacunas.listarUsuario", error);
  return (data as unknown as FilaConJoin[]).map(aDetalle);
}

/** Una aplicación del usuario por id; null si no existe o no es suya. */
export async function obtenerVacunaAplicada(id: string): Promise<VacunaAplicadaDetalle | null> {
  const userId = await requireUserId();
  if (!esUuid(id)) return null;
  const { data, error } = await getSupabase()
    .from("vacunas_aplicadas")
    .select(SELECT_DETALLE)
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw errorInterno("vacunas.obtener", error);
  return data ? aDetalle(data as unknown as FilaConJoin) : null;
}

// --------------------------- Reglas internas --------------------------

/** Verifica las reglas de negocio y devuelve la mascota y la vacuna del catálogo. */
async function validarReglas(
  userId: string,
  datos: DatosVacuna,
): Promise<{ mascota: Mascota; vacuna: CatalogoVacuna }> {
  const supabase = getSupabase();
  const [resMascota, resVacuna] = await Promise.all([
    supabase
      .from("mascotas")
      .select("*")
      .eq("id", datos.mascota_id)
      .eq("user_id", userId)
      .maybeSingle(),
    supabase.from("catalogo_vacunas").select("*").eq("id", datos.vacuna_id).maybeSingle(),
  ]);
  if (resMascota.error) throw errorInterno("vacunas.reglas.mascota", resMascota.error);
  if (resVacuna.error) throw errorInterno("vacunas.reglas.catalogo", resVacuna.error);

  const mascota = resMascota.data;
  const vacuna = resVacuna.data;
  if (!mascota) throw new ErrorNegocio("La mascota seleccionada no existe.", "mascota_id");
  if (!vacuna) throw new ErrorNegocio("La vacuna seleccionada no existe en el catálogo.", "vacuna_id");
  if (vacuna.especie !== mascota.especie) {
    throw new ErrorNegocio(
      `La vacuna "${vacuna.nombre}" no corresponde a la especie de ${mascota.nombre}.`,
      "vacuna_id",
    );
  }
  if (datos.fecha_aplicacion < mascota.fecha_nacimiento) {
    throw new ErrorNegocio(
      "La fecha de aplicación no puede ser anterior a la fecha de nacimiento de la mascota.",
      "fecha_aplicacion",
    );
  }
  return { mascota, vacuna };
}

function reglaDe(vacuna: CatalogoVacuna): ReglaRefuerzo {
  return {
    dosis_iniciales: vacuna.dosis_iniciales,
    intervalo_inicial_semanas: vacuna.intervalo_inicial_semanas,
    intervalo_refuerzo_meses: vacuna.intervalo_refuerzo_meses,
  };
}

/**
 * Recalcula la serie (mascota, vacuna) del usuario y actualiza `proxima_fecha`
 * de las filas que cambiaron. Se llama tras crear, editar o borrar.
 */
async function recalcularPar(userId: string, mascotaId: string, vacunaId: string): Promise<void> {
  const supabase = getSupabase();
  const [resFilas, resVacuna] = await Promise.all([
    supabase
      .from("vacunas_aplicadas")
      .select("id, fecha_aplicacion, proxima_fecha")
      .eq("user_id", userId)
      .eq("mascota_id", mascotaId)
      .eq("vacuna_id", vacunaId),
    supabase.from("catalogo_vacunas").select("*").eq("id", vacunaId).maybeSingle(),
  ]);
  if (resFilas.error) throw errorInterno("vacunas.recalcular.filas", resFilas.error);
  if (resVacuna.error) throw errorInterno("vacunas.recalcular.catalogo", resVacuna.error);
  if (!resVacuna.data || resFilas.data.length === 0) return;

  const actuales = new Map(resFilas.data.map((f) => [f.id, f.proxima_fecha]));
  const serie = recalcularSerie(resFilas.data, reglaDe(resVacuna.data));
  const cambios = serie.filter((s) => actuales.get(s.id) !== s.proxima_fecha);

  const resultados = await Promise.all(
    cambios.map((s) =>
      supabase
        .from("vacunas_aplicadas")
        .update({ proxima_fecha: s.proxima_fecha })
        .eq("id", s.id)
        .eq("user_id", userId),
    ),
  );
  const fallo = resultados.find((r) => r.error);
  if (fallo?.error) throw errorInterno("vacunas.recalcular.update", fallo.error);
}

// ------------------------------ Escritura -----------------------------

/** Registra una aplicación y recalcula la serie de ese par (mascota, vacuna). */
export async function registrarVacunaAplicada(datos: DatosVacuna): Promise<VacunaAplicada> {
  const userId = await requireUserId();
  const { vacuna } = await validarReglas(userId, datos);

  // proxima_fecha provisional (cumple el CHECK); recalcularPar fija la definitiva.
  const provisional = calcularProximaFecha(datos.fecha_aplicacion, 1, reglaDe(vacuna));
  const { data, error } = await getSupabase()
    .from("vacunas_aplicadas")
    .insert({ ...datos, user_id: userId, proxima_fecha: provisional })
    .select("*")
    .single();
  if (error) throw errorInterno("vacunas.registrar", error);

  await recalcularPar(userId, datos.mascota_id, datos.vacuna_id);
  return (await obtenerFila(userId, data.id)) ?? data;
}

/**
 * Actualiza una aplicación del usuario. Si cambió la mascota o la vacuna,
 * recalcula la serie anterior y la nueva.
 */
export async function actualizarVacunaAplicada(
  id: string,
  datos: DatosVacuna,
): Promise<VacunaAplicada> {
  const userId = await requireUserId();
  const anterior = await obtenerFila(userId, id);
  if (!anterior) throw new ErrorNoEncontrado("La vacuna registrada no existe.");

  const { vacuna } = await validarReglas(userId, datos);
  const provisional = calcularProximaFecha(datos.fecha_aplicacion, 1, reglaDe(vacuna));
  const { error } = await getSupabase()
    .from("vacunas_aplicadas")
    .update({ ...datos, proxima_fecha: provisional })
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw errorInterno("vacunas.actualizar", error);

  await recalcularPar(userId, datos.mascota_id, datos.vacuna_id);
  if (anterior.mascota_id !== datos.mascota_id || anterior.vacuna_id !== datos.vacuna_id) {
    await recalcularPar(userId, anterior.mascota_id, anterior.vacuna_id);
  }
  const actualizada = await obtenerFila(userId, id);
  if (!actualizada) throw new ErrorNoEncontrado("La vacuna registrada no existe.");
  return actualizada;
}

/** Elimina una aplicación del usuario y recalcula su serie. Devuelve la fila borrada. */
export async function eliminarVacunaAplicada(id: string): Promise<VacunaAplicada> {
  const userId = await requireUserId();
  const anterior = await obtenerFila(userId, id);
  if (!anterior) throw new ErrorNoEncontrado("La vacuna registrada no existe.");

  const { error } = await getSupabase()
    .from("vacunas_aplicadas")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw errorInterno("vacunas.eliminar", error);

  await recalcularPar(userId, anterior.mascota_id, anterior.vacuna_id);
  return anterior;
}

async function obtenerFila(userId: string, id: string): Promise<VacunaAplicada | null> {
  if (!esUuid(id)) return null;
  const { data, error } = await getSupabase()
    .from("vacunas_aplicadas")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw errorInterno("vacunas.obtenerFila", error);
  return data;
}
