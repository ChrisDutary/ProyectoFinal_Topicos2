/**
 * Fábricas de datos de prueba para las pruebas de `src/lib/dominio`.
 * Solo se usan desde archivos *.test.ts. Cada fábrica devuelve un objeto
 * completo y válido; las pruebas sobrescriben solo lo que les importa.
 */
import type {
  CatalogoVacuna,
  Mascota,
  ReglaRefuerzo,
  VacunaAplicada,
  VacunaAplicadaDetalle,
} from "@/types/dominio";

let contador = 0;
/** Id único y legible para pruebas. */
export function nuevoId(prefijo = "id"): string {
  contador += 1;
  return `${prefijo}-${contador}`;
}

export function crearMascota(datos: Partial<Mascota> = {}): Mascota {
  return {
    id: "m1",
    user_id: "user_test",
    nombre: "Firulais",
    especie: "perro",
    raza: null,
    fecha_nacimiento: "2025-01-01",
    peso_kg: null,
    foto_path: null,
    avatar: null,
    sexo: null,
    esterilizado: null,
    color: null,
    microchip: null,
    alergias: null,
    notas: null,
    principal: false,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
    ...datos,
  };
}

export function crearVacunaCatalogo(datos: Partial<CatalogoVacuna> = {}): CatalogoVacuna {
  return {
    id: "v-rabia",
    codigo: "perro_rabia",
    nombre: "Antirrábica",
    especie: "perro",
    edad_minima_semanas: 12,
    dosis_iniciales: 1,
    intervalo_inicial_semanas: null,
    intervalo_refuerzo_meses: 12,
    obligatoria: true,
    enfermedad_que_previene: "Rabia",
    descripcion: "Vacuna de prueba",
    created_at: "2025-01-01T00:00:00Z",
    ...datos,
  };
}

export function crearAplicacion(datos: Partial<VacunaAplicada> = {}): VacunaAplicada {
  return {
    id: datos.id ?? nuevoId("ap"),
    user_id: "user_test",
    mascota_id: "m1",
    vacuna_id: "v-rabia",
    fecha_aplicacion: "2026-01-10",
    proxima_fecha: "2027-01-10",
    veterinario: null,
    lote: null,
    costo: null,
    observaciones: null,
    created_at: "2026-01-10T00:00:00Z",
    updated_at: "2026-01-10T00:00:00Z",
    ...datos,
  };
}

export function crearDetalle(datos: Partial<VacunaAplicadaDetalle> = {}): VacunaAplicadaDetalle {
  return {
    ...crearAplicacion(datos),
    mascota_nombre: "Firulais",
    vacuna_nombre: "Antirrábica",
    vacuna_obligatoria: true,
    ...datos,
  };
}

/** Regla tipo DHPP: 3 dosis cada 3 semanas y refuerzo anual. */
export const REGLA_SERIE_3: ReglaRefuerzo = {
  dosis_iniciales: 3,
  intervalo_inicial_semanas: 3,
  intervalo_refuerzo_meses: 12,
};

/** Regla tipo antirrábica: 1 dosis y refuerzo anual. */
export const REGLA_DOSIS_UNICA: ReglaRefuerzo = {
  dosis_iniciales: 1,
  intervalo_inicial_semanas: null,
  intervalo_refuerzo_meses: 12,
};
