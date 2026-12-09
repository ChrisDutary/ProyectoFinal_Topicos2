/**
 * Conjunto de datos de ejemplo para las pruebas de `src/lib/reportes`.
 * hoy = 2026-06-15. Valores esperados (calculados a mano):
 *  - Firulais (perro, 2024): rabia vencida (156 días), DHPP completa y "próxima"
 *    (10 días), lepto opcional al día → cumplimiento 50 %.
 *  - Ñoño (gato, 6 semanas): triple felina pendiente por edad → 100 %.
 *  - Luna (gato, 2025): triple felina completa al día (66 días) → 100 %.
 *  - Gasto total B/. 130.50 · 2024: 65 · 2025: 45.50 · 2026: 20.
 */
import {
  crearDetalle,
  crearMascota,
  crearVacunaCatalogo,
} from "@/lib/dominio/__fixtures__";
import type { DatosInforme } from "./tipos";

export const HOY = "2026-06-15";

export const FIRULAIS = crearMascota({ id: "m1", nombre: "Firulais", especie: "perro", fecha_nacimiento: "2024-01-01", raza: "Mestizo", peso_kg: 12.5 });
export const NONO = crearMascota({ id: "m2", nombre: "Ñoño", especie: "gato", fecha_nacimiento: "2026-05-01" });
export const LUNA = crearMascota({ id: "m3", nombre: "Luna", especie: "gato", fecha_nacimiento: "2025-01-01" });

export const RABIA = crearVacunaCatalogo({ id: "v-rabia", nombre: "Antirrábica", enfermedad_que_previene: "Rabia" });
export const DHPP = crearVacunaCatalogo({
  id: "v-dhpp",
  codigo: "perro_dhpp",
  nombre: "Polivalente DHPP",
  edad_minima_semanas: 6,
  dosis_iniciales: 3,
  intervalo_inicial_semanas: 3,
  enfermedad_que_previene: "Moquillo, hepatitis, parvovirus",
});
export const LEPTO = crearVacunaCatalogo({ id: "v-lepto", codigo: "perro_lepto", nombre: "Leptospirosis", obligatoria: false, enfermedad_que_previene: "Leptospirosis" });
export const TRIPLE = crearVacunaCatalogo({
  id: "v-triple",
  codigo: "gato_triple",
  nombre: "Triple felina",
  especie: "gato",
  edad_minima_semanas: 8,
  dosis_iniciales: 2,
  intervalo_inicial_semanas: 3,
  enfermedad_que_previene: "Rinotraqueítis, calicivirus, panleucopenia",
});

const f = (d: Parameters<typeof crearDetalle>[0]) =>
  crearDetalle({
    mascota_nombre: d?.mascota_id === "m3" ? "Luna" : "Firulais",
    ...d,
  });

export const APLICACIONES = [
  f({ id: "a1", mascota_id: "m1", vacuna_id: "v-rabia", vacuna_nombre: "Antirrábica", fecha_aplicacion: "2024-01-10", proxima_fecha: "2025-01-10", costo: 15, veterinario: "Clínica Sol" }),
  f({ id: "a2", mascota_id: "m1", vacuna_id: "v-rabia", vacuna_nombre: "Antirrábica", fecha_aplicacion: "2025-01-10", proxima_fecha: "2026-01-10", costo: 15.5, veterinario: "Clínica Sol", lote: "L-77" }),
  f({ id: "a3", mascota_id: "m1", vacuna_id: "v-dhpp", vacuna_nombre: "Polivalente DHPP", fecha_aplicacion: "2024-03-01", proxima_fecha: "2024-03-22", costo: 25, veterinario: "VetPlus" }),
  f({ id: "a4", mascota_id: "m1", vacuna_id: "v-dhpp", vacuna_nombre: "Polivalente DHPP", fecha_aplicacion: "2024-03-22", proxima_fecha: "2024-04-12", costo: null, veterinario: "VetPlus" }),
  f({ id: "a5", mascota_id: "m1", vacuna_id: "v-dhpp", vacuna_nombre: "Polivalente DHPP", fecha_aplicacion: "2024-04-12", proxima_fecha: "2026-06-25", costo: 25, veterinario: "VetPlus" }),
  f({ id: "a6", mascota_id: "m1", vacuna_id: "v-lepto", vacuna_nombre: "Leptospirosis", vacuna_obligatoria: false, fecha_aplicacion: "2026-03-01", proxima_fecha: "2027-03-01", costo: 20, veterinario: null }),
  f({ id: "a7", mascota_id: "m3", vacuna_id: "v-triple", vacuna_nombre: "Triple felina", fecha_aplicacion: "2025-03-01", proxima_fecha: "2025-03-22", costo: 30, veterinario: "Clínica Sol" }),
  f({ id: "a8", mascota_id: "m3", vacuna_id: "v-triple", vacuna_nombre: "Triple felina", fecha_aplicacion: "2025-03-22", proxima_fecha: "2026-08-20", costo: null, veterinario: "  " }),
];

export function crearDatos(parcial: Partial<DatosInforme> = {}): DatosInforme {
  return {
    mascotas: [LUNA, FIRULAIS, NONO],
    aplicaciones: APLICACIONES,
    catalogo: [RABIA, DHPP, LEPTO, TRIPLE],
    ...parcial,
  };
}
