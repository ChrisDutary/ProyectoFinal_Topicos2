import { describe, expect, it } from "vitest";
import { crearDatos, HOY, NONO } from "./__fixtures__";
import {
  construirInforme,
  filtrosDeInforme,
  informeCumplimiento,
  informeFaltantes,
  informeGastos,
  informeHistorial,
  informeProximas,
  informeVacio,
  informeVencidas,
  informeVeterinarias,
} from "./informes";
import { INFORMES } from "./parametros";

const datos = crearDatos();

describe("filtrosDeInforme", () => {
  const todos = { mascotaId: "m1", vacunaId: "v", desde: "2024-01-01", hasta: "2024-12-31" };
  it("conserva todos los filtros en historial", () => {
    expect(filtrosDeInforme("historial", todos)).toEqual(todos);
  });
  it("descarta fechas en próximas y faltantes", () => {
    expect(filtrosDeInforme("proximas", todos)).toEqual({ mascotaId: "m1", vacunaId: "v" });
    expect(filtrosDeInforme("faltantes", todos)).toEqual({ mascotaId: "m1", vacunaId: "v" });
  });
  it("cumplimiento solo usa mascota", () => {
    expect(filtrosDeInforme("cumplimiento", todos)).toEqual({ mascotaId: "m1" });
  });
  it("no agrega claves vacías", () => {
    expect(filtrosDeInforme("historial", {})).toEqual({});
  });
});

describe("informeHistorial", () => {
  it("agrupa por mascota en orden alfabético y omite mascotas sin aplicaciones", () => {
    const inf = informeHistorial(datos, {}, HOY);
    expect(inf.total).toBe(8);
    expect(inf.grupos.map((g) => g.mascota.nombre)).toEqual(["Firulais", "Luna"]);
    expect(inf.grupos[0].filas).toHaveLength(6);
  });

  it("ordena por fecha de aplicación descendente", () => {
    const filas = informeHistorial(datos, {}, HOY).grupos[0].filas;
    expect(filas.map((f) => f.id)).toEqual(["a6", "a2", "a5", "a4", "a3", "a1"]);
  });

  it("solo la última dosis tiene estado; las anteriores quedan como reemplazadas", () => {
    const filas = informeHistorial(datos, {}, HOY).grupos[0].filas;
    const porId = Object.fromEntries(filas.map((f) => [f.id, f]));
    expect(porId.a2.estado).toBe("vencida");
    expect(porId.a2.diasRestantes).toBe(-156);
    expect(porId.a5.estado).toBe("proxima");
    expect(porId.a6.estado).toBe("al_dia");
    expect(porId.a1.estado).toBeNull();
    expect(porId.a1.diasRestantes).toBeNull();
    expect(porId.a3.estado).toBeNull();
  });

  it("el rango de fechas no convierte una dosis vieja en la vigente", () => {
    const inf = informeHistorial(datos, { desde: "2024-01-01", hasta: "2024-12-31" }, HOY);
    expect(inf.total).toBe(4);
    const a1 = inf.grupos[0].filas.find((f) => f.id === "a1");
    expect(a1?.estado).toBeNull();
  });

  it("filtra por mascota y vacuna", () => {
    const inf = informeHistorial(datos, { mascotaId: "m1", vacunaId: "v-dhpp" }, HOY);
    expect(inf.total).toBe(3);
    expect(inf.grupos).toHaveLength(1);
  });

  it("sin resultados devuelve grupos vacíos", () => {
    const inf = informeHistorial(datos, { mascotaId: "m2" }, HOY);
    expect(inf).toEqual({ tipo: "historial", grupos: [], total: 0 });
    expect(informeVacio(inf)).toBe(true);
  });
});

describe("informeFaltantes", () => {
  it("usa evaluarEsquema: faltantes con motivo y pendientes por edad", () => {
    const inf = informeFaltantes(datos, {}, HOY);
    expect(inf.mascotas.map((m) => m.mascota.nombre)).toEqual(["Firulais", "Luna", "Ñoño"]);
    const firulais = inf.mascotas[0];
    expect(firulais.faltantes.map((i) => [i.vacuna.id, i.motivo])).toEqual([
      ["v-rabia", "refuerzo_vencido"],
    ]);
    expect(firulais.porcentajeCumplimiento).toBe(50);
    const nono = inf.mascotas[2];
    expect(nono.faltantes).toEqual([]);
    expect(nono.pendientesPorEdad.map((i) => i.vacuna.id)).toEqual(["v-triple"]);
    expect(nono.edadSemanas).toBe(6);
    expect(inf.totalFaltantes).toBe(1);
  });

  it("detecta serie incompleta y sin aplicar", () => {
    const soloUna = crearDatos({
      aplicaciones: datos.aplicaciones.filter((a) => a.id === "a3"),
    });
    const items = informeFaltantes(soloUna, { mascotaId: "m1" }, HOY).mascotas[0].faltantes;
    expect(items.map((i) => [i.vacuna.id, i.motivo])).toEqual([
      ["v-rabia", "sin_aplicar"],
      ["v-dhpp", "serie_incompleta"],
    ]);
  });

  it("filtra por vacuna", () => {
    const inf = informeFaltantes(datos, { vacunaId: "v-dhpp" }, HOY);
    expect(inf.totalFaltantes).toBe(0);
    expect(informeVacio(inf)).toBe(false);
  });
});

describe("informeProximas", () => {
  it("respeta la ventana de 30/60/90 días", () => {
    expect(informeProximas(datos, {}, HOY, 30).filas.map((f) => f.id)).toEqual(["a5"]);
    expect(informeProximas(datos, {}, HOY, 60).filas.map((f) => f.id)).toEqual(["a5"]);
    expect(informeProximas(datos, {}, HOY, 90).filas.map((f) => f.id)).toEqual(["a5", "a8"]);
  });

  it("filtra por mascota e ignora el rango de fechas", () => {
    const inf = informeProximas(datos, { mascotaId: "m3", desde: "2030-01-01" }, HOY, 90);
    expect(inf.filas.map((f) => f.id)).toEqual(["a8"]);
    expect(inf.dias).toBe(90);
  });
});

describe("informeVencidas", () => {
  it("lista la última dosis vencida con días de atraso", () => {
    const inf = informeVencidas(datos, {}, HOY);
    expect(inf.filas.map((f) => [f.id, f.diasAtraso])).toEqual([["a2", 156]]);
  });

  it("el rango aplica a la fecha de la última dosis, no a dosis reemplazadas", () => {
    expect(informeVencidas(datos, { desde: "2024-01-01", hasta: "2024-12-31" }, HOY).filas).toEqual([]);
    expect(informeVencidas(datos, { desde: "2025-01-01", hasta: "2025-01-31" }, HOY).filas).toHaveLength(1);
  });

  it("ordena las más atrasadas primero", () => {
    const extra = crearDatos({
      aplicaciones: [
        ...datos.aplicaciones,
        { ...datos.aplicaciones[6], id: "a9", vacuna_id: "v-x", proxima_fecha: "2025-12-01" },
      ],
    });
    expect(informeVencidas(extra, {}, HOY).filas.map((f) => f.id)).toEqual(["a9", "a2"]);
  });
});

describe("informeCumplimiento", () => {
  it("calcula porcentaje, cumplidas y aplicables por mascota y el promedio", () => {
    const inf = informeCumplimiento(datos, {}, HOY);
    expect(
      inf.mascotas.map((m) => [m.mascota.nombre, m.porcentaje, m.cumplidas, m.aplicables, m.faltantes]),
    ).toEqual([
      ["Firulais", 50, 1, 2, 1],
      ["Luna", 100, 1, 1, 0],
      ["Ñoño", 100, 0, 0, 0],
    ]);
    expect(inf.promedio).toBe(83);
  });

  it("promedio null sin mascotas", () => {
    const inf = informeCumplimiento(crearDatos({ mascotas: [] }), {}, HOY);
    expect(inf.promedio).toBeNull();
    expect(informeVacio(inf)).toBe(true);
  });

  it("filtra por mascota", () => {
    expect(informeCumplimiento(datos, { mascotaId: NONO.id }, HOY).mascotas).toHaveLength(1);
  });
});

describe("informeGastos", () => {
  it("suma por mascota, mes y año ignorando costos null", () => {
    const inf = informeGastos(datos, {});
    expect(inf.total).toBe(130.5);
    expect(inf.porAnio.map((t) => [t.clave, t.total])).toEqual([
      ["2024", 65],
      ["2025", 45.5],
      ["2026", 20],
    ]);
    expect(inf.porMascota.map((t) => [t.etiqueta, t.total])).toEqual([
      ["Firulais", 100.5],
      ["Luna", 30],
    ]);
    expect(inf.porMes[0]).toEqual({ clave: "2024-01", etiqueta: "ene 2024", total: 15 });
    expect(inf.conCosto).toBe(6);
    expect(inf.sinCosto).toBe(2);
  });

  it("aplica filtros de fecha y queda vacío si no hay costos", () => {
    const inf = informeGastos(datos, { desde: "2026-01-01" });
    expect(inf.total).toBe(20);
    const vacio = informeGastos(datos, { mascotaId: "m2" });
    expect(informeVacio(vacio)).toBe(true);
    expect(vacio.total).toBe(0);
  });
});

describe("informeVeterinarias", () => {
  it("cuenta por veterinaria con sus mascotas y 'Sin especificar'", () => {
    const inf = informeVeterinarias(datos, {});
    expect(inf.filas.map((f) => [f.etiqueta, f.total, f.mascotas])).toEqual([
      ["Clínica Sol", 3, ["Firulais", "Luna"]],
      ["VetPlus", 3, ["Firulais"]],
      ["Sin especificar", 2, ["Firulais", "Luna"]],
    ]);
    expect(inf.total).toBe(8);
  });

  it("filtra por fechas", () => {
    const inf = informeVeterinarias(datos, { desde: "2026-01-01" });
    expect(inf.filas.map((f) => f.etiqueta)).toEqual(["Sin especificar"]);
  });
});

describe("construirInforme", () => {
  it("devuelve el informe de cada pestaña", () => {
    for (const meta of INFORMES) {
      const inf = construirInforme(meta.id, datos, {}, HOY, 30);
      expect(inf.tipo).toBe(meta.id);
      expect(informeVacio(inf)).toBe(false);
    }
  });

  it("informeVacio detecta listas vacías", () => {
    const sin = crearDatos({ aplicaciones: [] });
    expect(informeVacio(construirInforme("proximas", sin, {}, HOY, 30))).toBe(true);
    expect(informeVacio(construirInforme("vencidas", sin, {}, HOY, 30))).toBe(true);
    expect(informeVacio(construirInforme("veterinarias", sin, {}, HOY, 30))).toBe(true);
  });
});
