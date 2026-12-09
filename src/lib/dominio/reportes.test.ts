import { describe, expect, it } from "vitest";
import { crearDetalle } from "./__fixtures__";
import {
  filtrarAplicaciones,
  gastoPorAnio,
  gastoPorMascota,
  gastoPorMes,
  proximasEnDias,
  resumenDashboard,
  vacunasPorVeterinaria,
  vencidas,
} from "./reportes";

const HOY = "2026-06-01";

describe("filtrarAplicaciones", () => {
  const datos = [
    crearDetalle({ id: "1", mascota_id: "m1", vacuna_id: "v1", fecha_aplicacion: "2026-01-01" }),
    crearDetalle({ id: "2", mascota_id: "m1", vacuna_id: "v2", fecha_aplicacion: "2026-02-15" }),
    crearDetalle({ id: "3", mascota_id: "m2", vacuna_id: "v1", fecha_aplicacion: "2026-03-31" }),
    crearDetalle({ id: "4", mascota_id: "m2", vacuna_id: "v2", fecha_aplicacion: "2026-04-01" }),
  ];
  const ids = (lista: { id: string }[]) => lista.map((a) => a.id);

  it("sin filtros devuelve todo", () => {
    expect(ids(filtrarAplicaciones(datos, {}))).toEqual(["1", "2", "3", "4"]);
  });

  it("filtra por mascota y por vacuna", () => {
    expect(ids(filtrarAplicaciones(datos, { mascotaId: "m2" }))).toEqual(["3", "4"]);
    expect(ids(filtrarAplicaciones(datos, { vacunaId: "v1" }))).toEqual(["1", "3"]);
  });

  it("el rango de fechas es inclusivo en ambos extremos", () => {
    expect(ids(filtrarAplicaciones(datos, { desde: "2026-02-15", hasta: "2026-03-31" }))).toEqual([
      "2",
      "3",
    ]);
    expect(ids(filtrarAplicaciones(datos, { desde: "2026-04-01" }))).toEqual(["4"]);
    expect(ids(filtrarAplicaciones(datos, { hasta: "2026-01-01" }))).toEqual(["1"]);
  });

  it("combina todos los filtros", () => {
    expect(
      ids(
        filtrarAplicaciones(datos, {
          mascotaId: "m2",
          vacunaId: "v1",
          desde: "2026-03-01",
          hasta: "2026-12-31",
        }),
      ),
    ).toEqual(["3"]);
    expect(filtrarAplicaciones(datos, { mascotaId: "m1", vacunaId: "v1", desde: "2026-02-01" })).toEqual([]);
  });

  it("ignora filtros vacíos (string vacío)", () => {
    expect(filtrarAplicaciones(datos, { mascotaId: "", desde: "" })).toHaveLength(4);
  });
});

describe("proximasEnDias", () => {
  it("incluye [hoy, hoy+dias] inclusivo, solo últimas aplicaciones, orden asc", () => {
    const datos = [
      crearDetalle({ id: "limite", vacuna_id: "v1", proxima_fecha: "2026-07-01" }), // +30
      crearDetalle({ id: "hoy", vacuna_id: "v2", proxima_fecha: HOY }), // 0
      crearDetalle({ id: "fuera", vacuna_id: "v3", proxima_fecha: "2026-07-02" }), // +31
      crearDetalle({ id: "vencida", vacuna_id: "v4", proxima_fecha: "2026-05-31" }), // -1
      // reemplazada: vence en 10 días pero ya hay una aplicación posterior
      crearDetalle({ id: "vieja", vacuna_id: "v5", fecha_aplicacion: "2025-06-11", proxima_fecha: "2026-06-11" }),
      crearDetalle({ id: "nueva", vacuna_id: "v5", fecha_aplicacion: "2026-05-01", proxima_fecha: "2027-05-01" }),
    ];
    const res = proximasEnDias(datos, HOY, 30);
    expect(res.map((r) => r.id)).toEqual(["hoy", "limite"]);
    expect(res[1].diasRestantes).toBe(30);
    expect(res[1].estado).toBe("al_dia");
  });

  it("60 y 90 días amplían la ventana", () => {
    const datos = [
      crearDetalle({ id: "a", vacuna_id: "v1", proxima_fecha: "2026-07-31" }), // +60
      crearDetalle({ id: "b", vacuna_id: "v2", proxima_fecha: "2026-08-30" }), // +90
    ];
    expect(proximasEnDias(datos, HOY, 60).map((r) => r.id)).toEqual(["a"]);
    expect(proximasEnDias(datos, HOY, 90).map((r) => r.id)).toEqual(["a", "b"]);
  });
});

describe("vencidas", () => {
  it("solo últimas aplicaciones vencidas, más atrasadas primero", () => {
    const datos = [
      crearDetalle({ id: "poco", vacuna_id: "v1", proxima_fecha: "2026-05-30" }),
      crearDetalle({ id: "mucho", vacuna_id: "v2", proxima_fecha: "2025-12-01" }),
      crearDetalle({ id: "hoy", vacuna_id: "v3", proxima_fecha: HOY }),
      crearDetalle({ id: "vieja", vacuna_id: "v4", fecha_aplicacion: "2024-01-01", proxima_fecha: "2025-01-01" }),
      crearDetalle({ id: "nueva", vacuna_id: "v4", fecha_aplicacion: "2026-01-01", proxima_fecha: "2027-01-01" }),
    ];
    const res = vencidas(datos, HOY);
    expect(res.map((r) => r.id)).toEqual(["mucho", "poco"]);
    expect(res[0].diasRestantes).toBe(-182);
    expect(res[1].diasRestantes).toBe(-2);
    expect(res.every((r) => r.estado === "vencida")).toBe(true);
  });
});

describe("gastoPorMascota", () => {
  it("suma por mascota, ignora costos null y ordena desc", () => {
    const datos = [
      crearDetalle({ mascota_id: "m1", mascota_nombre: "Firulais", costo: 10.1 }),
      crearDetalle({ mascota_id: "m1", mascota_nombre: "Firulais", costo: 20.2 }),
      crearDetalle({ mascota_id: "m2", mascota_nombre: "Michi", costo: 50 }),
      crearDetalle({ mascota_id: "m2", mascota_nombre: "Michi", costo: null }),
      crearDetalle({ mascota_id: "m3", mascota_nombre: "Sin costo", costo: null }),
    ];
    expect(gastoPorMascota(datos)).toEqual([
      { clave: "m2", etiqueta: "Michi", total: 50 },
      { clave: "m1", etiqueta: "Firulais", total: 30.3 },
    ]);
  });

  it("cuenta costo 0 y en empate ordena por etiqueta", () => {
    const datos = [
      crearDetalle({ mascota_id: "m2", mascota_nombre: "Zeus", costo: 0 }),
      crearDetalle({ mascota_id: "m1", mascota_nombre: "Ada", costo: 0 }),
    ];
    expect(gastoPorMascota(datos).map((t) => t.etiqueta)).toEqual(["Ada", "Zeus"]);
  });

  it("lista vacía → vacía", () => {
    expect(gastoPorMascota([])).toEqual([]);
  });
});

describe("gastoPorMes", () => {
  it("agrupa por YYYY-MM con etiqueta en español y orden cronológico", () => {
    const datos = [
      crearDetalle({ fecha_aplicacion: "2026-01-20", costo: 15 }),
      crearDetalle({ fecha_aplicacion: "2025-12-31", costo: 5 }),
      crearDetalle({ fecha_aplicacion: "2026-01-02", costo: 10 }),
      crearDetalle({ fecha_aplicacion: "2026-09-02", costo: 7.5 }),
      crearDetalle({ fecha_aplicacion: "2026-03-01", costo: null }),
    ];
    expect(gastoPorMes(datos)).toEqual([
      { clave: "2025-12", etiqueta: "dic 2025", total: 5 },
      { clave: "2026-01", etiqueta: "ene 2026", total: 25 },
      { clave: "2026-09", etiqueta: "sep 2026", total: 7.5 },
    ]);
  });

  it("usa las 12 abreviaturas en español", () => {
    const datos = Array.from({ length: 12 }, (_, i) =>
      crearDetalle({ fecha_aplicacion: `2026-${String(i + 1).padStart(2, "0")}-01`, costo: 1 }),
    );
    expect(gastoPorMes(datos).map((t) => t.etiqueta.split(" ")[0])).toEqual([
      "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic",
    ]);
  });
});

describe("gastoPorAnio", () => {
  it("agrupa por año, clave = etiqueta, orden cronológico e ignora null", () => {
    const datos = [
      crearDetalle({ fecha_aplicacion: "2026-05-01", costo: 0.1 }),
      crearDetalle({ fecha_aplicacion: "2024-05-01", costo: 30 }),
      crearDetalle({ fecha_aplicacion: "2026-11-01", costo: 0.2 }),
      crearDetalle({ fecha_aplicacion: "2025-01-01", costo: null }),
    ];
    expect(gastoPorAnio(datos)).toEqual([
      { clave: "2024", etiqueta: "2024", total: 30 },
      { clave: "2026", etiqueta: "2026", total: 0.3 },
    ]);
  });
});

describe("vacunasPorVeterinaria", () => {
  it("cuenta aplicaciones por veterinario, null o vacío → 'Sin especificar', orden desc", () => {
    const datos = [
      crearDetalle({ veterinario: "Clínica Sur" }),
      crearDetalle({ veterinario: null }),
      crearDetalle({ veterinario: "Dr. Pérez" }),
      crearDetalle({ veterinario: "  Dr. Pérez " }),
      crearDetalle({ veterinario: "Dr. Pérez" }),
      crearDetalle({ veterinario: "   " }),
    ];
    expect(vacunasPorVeterinaria(datos)).toEqual([
      { clave: "Dr. Pérez", etiqueta: "Dr. Pérez", total: 3 },
      { clave: "Sin especificar", etiqueta: "Sin especificar", total: 2 },
      { clave: "Clínica Sur", etiqueta: "Clínica Sur", total: 1 },
    ]);
  });
});

describe("resumenDashboard", () => {
  it("cuenta estados solo sobre la última aplicación por (mascota, vacuna)", () => {
    const datos = [
      // m1/v1: la vieja está vencida pero fue reemplazada → cuenta solo la nueva (al_dia)
      crearDetalle({ mascota_id: "m1", vacuna_id: "v1", fecha_aplicacion: "2025-01-01", proxima_fecha: "2026-01-01", costo: 20 }),
      crearDetalle({ mascota_id: "m1", vacuna_id: "v1", fecha_aplicacion: "2026-01-01", proxima_fecha: "2027-01-01", costo: 25.5 }),
      crearDetalle({ mascota_id: "m1", vacuna_id: "v2", proxima_fecha: "2026-06-10", costo: null }), // proxima
      crearDetalle({ mascota_id: "m2", vacuna_id: "v1", proxima_fecha: "2026-05-01", costo: 10 }), // vencida
      crearDetalle({ mascota_id: "m2", vacuna_id: "v2", proxima_fecha: HOY }), // proxima (día 0)
    ];
    expect(resumenDashboard(3, datos, HOY)).toEqual({
      totalMascotas: 3,
      totalAplicadas: 5,
      proximas: 2,
      vencidas: 1,
      alDia: 1,
      gastoTotal: 55.5,
    });
  });

  it("sin aplicaciones → todo en cero", () => {
    expect(resumenDashboard(0, [], HOY)).toEqual({
      totalMascotas: 0,
      totalAplicadas: 0,
      proximas: 0,
      vencidas: 0,
      alDia: 0,
      gastoTotal: 0,
    });
  });
});
