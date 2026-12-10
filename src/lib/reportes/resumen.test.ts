import { describe, expect, it } from "vitest";
import { crearDetalle, crearMascota } from "@/lib/dominio/__fixtures__";
import { crearDatos, DHPP, HOY, LEPTO, RABIA } from "./__fixtures__";
import { construirReporteMascotas, fraseResumen, proteccionDe } from "./resumen";

const datos = crearDatos();

describe("construirReporteMascotas · todo el historial", () => {
  const r = construirReporteMascotas(datos, HOY);
  const [firulais, luna, nono] = r.mascotas;

  it("una tarjeta por mascota, en orden alfabético", () => {
    expect(r.mascotas.map((m) => m.mascota.nombre)).toEqual(["Firulais", "Luna", "Ñoño"]);
    expect(r.periodo).toBe("todo");
    expect(r.etiquetaPeriodo).toBe("Todo el historial");
    expect(r.mascotaId).toBeUndefined();
  });

  it("datos básicos y protección", () => {
    expect([firulais.especie, firulais.edad]).toEqual(["Perro", "2 años"]);
    expect(firulais.proteccion).toEqual({
      porcentaje: 50,
      cumplidas: 1,
      aplicables: 2,
      faltantes: 1,
      nivel: "parcial",
      frase: "Le falta 1 vacuna esencial.",
    });
    expect(luna.proteccion.nivel).toBe("completa");
    expect(luna.proteccion.frase).toBe("Tiene todas sus vacunas esenciales al día.");
    expect(nono.proteccion.nivel).toBe("sin_esquema");
    expect(nono.proteccion.frase).toBe("Aún es muy joven para sus vacunas esenciales.");
    expect(nono.porEdad).toEqual([{ vacunaNombre: "Triple felina", desdeSemanas: 8 }]);
  });

  it("qué hacer ahora: refuerzo vencido con motivo en palabras simples", () => {
    expect(firulais.pendientes).toEqual([
      {
        vacunaId: "v-rabia",
        vacunaNombre: "Antirrábica",
        previene: "Rabia",
        obligatoria: true,
        tipo: "vencida",
        motivo: "Le toca el refuerzo desde el 10/01/2026 (hace 156 días).",
        diasAtraso: 156,
      },
    ]);
    expect(luna.pendientes).toEqual([]);
    expect(nono.pendientes).toEqual([]);
  });

  it("próximas: última dosis de cada vacuna desde hoy, por fecha", () => {
    expect(firulais.proximas.map((p) => [p.vacunaNombre, p.fecha, p.diasRestantes, p.estado, p.detalle])).toEqual([
      ["Polivalente DHPP", "2026-06-25", 10, "proxima", "Refuerzo"],
      ["Leptospirosis", "2027-03-01", 259, "al_dia", "Refuerzo"],
    ]);
    expect(nono.proximas).toEqual([]);
  });

  it("historial y gasto por mascota (con desglose por año)", () => {
    expect(firulais.historial.map((f) => f.id)).toEqual(["a6", "a2", "a5", "a4", "a3", "a1"]);
    expect(firulais.gasto.total).toBe(100.5);
    expect(firulais.gasto.porAnio.map((t) => [t.clave, t.total])).toEqual([
      ["2024", 65],
      ["2025", 15.5],
      ["2026", 20],
    ]);
    expect(firulais.gasto.sinCosto).toBe(1);
    expect(nono.gasto).toEqual({ total: 0, porAnio: [], sinCosto: 0 });
  });

  it("resumen general y frase", () => {
    expect(r.general).toEqual({
      mascotas: 3,
      vencidas: 1,
      sinAplicar: 0,
      proximas: 1,
      gasto: 130.5,
      frase: "Tienes 3 mascotas. 1 vacuna vencida y 1 que toca en los próximos 15 días.",
    });
  });

  it("todas las mascotas: gasto por mes, gráfico de 12 meses y veterinarias", () => {
    expect(r.gastoPorMes[0]).toEqual({ clave: "2024-01", etiqueta: "ene 2024", total: 15 });
    expect(r.gastoMensual).toHaveLength(12);
    expect(r.gastoMensual[0].clave).toBe("2025-07");
    expect(r.gastoMensual[11].clave).toBe("2026-06");
    expect(r.veterinarias.map((v) => [v.etiqueta, v.total])).toEqual([
      ["Clínica Sol", 3],
      ["VetPlus", 3],
      ["Sin especificar", 2],
    ]);
    expect(r.aplicacionesPeriodo).toBe(8);
  });
});

describe("construirReporteMascotas · filtros", () => {
  it("el período solo cambia historial, gasto y veterinarias", () => {
    const r = construirReporteMascotas(datos, HOY, { periodo: "anio" });
    const [firulais, luna] = r.mascotas;
    expect(r.etiquetaPeriodo).toBe("Año 2026");
    expect(firulais.historial.map((f) => f.id)).toEqual(["a6"]);
    expect(firulais.gasto.total).toBe(20);
    expect(firulais.pendientes).toHaveLength(1);
    expect(luna.historial).toEqual([]);
    expect(r.general.gasto).toBe(20);
    expect(r.gastoMensual.map((m) => m.clave)).toEqual([
      "2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06",
    ]);
    expect(r.veterinarias.map((v) => v.etiqueta)).toEqual(["Sin especificar"]);
  });

  it("año pasado: gráfico de enero a diciembre", () => {
    const r = construirReporteMascotas(datos, HOY, { periodo: "anio-anterior" });
    expect(r.gastoMensual.map((m) => m.clave)[0]).toBe("2025-01");
    expect(r.gastoMensual).toHaveLength(12);
    expect(r.gastoPorMes.map((t) => [t.clave, t.total])).toEqual([
      ["2025-01", 15.5],
      ["2025-03", 30],
    ]);
  });

  it("filtra por mascota y ajusta la frase", () => {
    const r = construirReporteMascotas(datos, HOY, { mascotaId: "m3" });
    expect(r.mascotaId).toBe("m3");
    expect(r.mascotas.map((m) => m.mascota.nombre)).toEqual(["Luna"]);
    expect(r.general.frase).toBe("Mostrando solo a Luna. Todo está al día: no hay vacunas vencidas ni pendientes.");
    expect(r.veterinarias.map((v) => v.etiqueta)).toEqual(["Clínica Sol", "Sin especificar"]);
  });

  it("una mascota que no existe se ignora (muestra todas)", () => {
    const r = construirReporteMascotas(datos, HOY, { mascotaId: "otra" });
    expect(r.mascotaId).toBeUndefined();
    expect(r.mascotas).toHaveLength(3);
  });

  it("sin aplicaciones: sin gráfico ni veterinarias", () => {
    const r = construirReporteMascotas(crearDatos({ aplicaciones: [] }), HOY);
    expect(r.gastoMensual).toEqual([]);
    expect(r.veterinarias).toEqual([]);
    // Firulais: antirrábica y DHPP; Luna: triple felina.
    expect(r.general.sinAplicar).toBe(3);
  });
});

describe("pendientes: sin aplicar, serie incompleta y opcional vencida", () => {
  const rex = crearMascota({ id: "m9", nombre: "Rex", fecha_nacimiento: "2024-01-01" });
  const ap = (d: Parameters<typeof crearDetalle>[0]) => crearDetalle({ mascota_id: "m9", mascota_nombre: "Rex", ...d });

  it("serie incompleta vencida, opcional vencida y obligatoria sin aplicar (en ese orden)", () => {
    const d = crearDatos({
      mascotas: [rex],
      catalogo: [RABIA, DHPP, LEPTO],
      aplicaciones: [
        ap({ id: "b1", vacuna_id: "v-dhpp", vacuna_nombre: "Polivalente DHPP", fecha_aplicacion: "2026-05-01", proxima_fecha: "2026-05-22" }),
        ap({ id: "b2", vacuna_id: "v-lepto", vacuna_nombre: "Leptospirosis", vacuna_obligatoria: false, fecha_aplicacion: "2025-01-01", proxima_fecha: "2026-01-01" }),
      ],
    });
    const [m] = construirReporteMascotas(d, HOY).mascotas;
    expect(m.pendientes.map((p) => [p.vacunaNombre, p.tipo, p.motivo])).toEqual([
      ["Polivalente DHPP", "vencida", "Le toca la dosis 2 de 3 desde el 22/05/2026 (hace 24 días)."],
      ["Leptospirosis", "vencida", "Venció hace 165 días. Es opcional: pregunta a tu veterinario si la necesita."],
      ["Antirrábica", "sin_aplicar", "Aún no tiene esta vacuna."],
    ]);
    expect(m.proteccion.nivel).toBe("baja");
    expect(m.proteccion.frase).toBe("Le faltan 2 vacunas esenciales.");
  });

  it("serie incompleta que aún no vence va a próximas como 'Dosis 2 de 3'", () => {
    const d = crearDatos({
      mascotas: [rex],
      catalogo: [DHPP],
      aplicaciones: [
        ap({ id: "c1", vacuna_id: "v-dhpp", vacuna_nombre: "Polivalente DHPP", fecha_aplicacion: "2026-06-01", proxima_fecha: "2026-06-22" }),
        // Vacuna fuera del catálogo: próxima sin detalle.
        ap({ id: "c2", vacuna_id: "v-x", vacuna_nombre: "Otra", fecha_aplicacion: "2026-06-01", proxima_fecha: "2026-12-01" }),
      ],
    });
    const [m] = construirReporteMascotas(d, HOY).mascotas;
    expect(m.pendientes).toEqual([]);
    expect(m.proximas.map((p) => [p.vacunaNombre, p.detalle])).toEqual([
      ["Polivalente DHPP", "Dosis 2 de 3"],
      ["Otra", null],
    ]);
  });
});

describe("proteccionDe y fraseResumen", () => {
  it("sin esquema y sin pendientes por edad", () => {
    const p = proteccionDe({ porcentaje: 100, cumplidas: 0, aplicables: 0, faltantes: 0 }, false);
    expect(p.frase).toBe("No hay vacunas esenciales registradas para su especie.");
  });

  it("frase con todos los tipos y plurales", () => {
    expect(fraseResumen({ mascotas: 1, vencidas: 2, sinAplicar: 1, proximas: 3, gasto: 0 })).toBe(
      "Tienes 1 mascota. 2 vacunas vencidas, 1 vacuna esencial sin aplicar y 3 que tocan en los próximos 15 días.",
    );
    expect(fraseResumen({ mascotas: 2, vencidas: 0, sinAplicar: 2, proximas: 0, gasto: 0 })).toBe(
      "Tienes 2 mascotas. 2 vacunas esenciales sin aplicar.",
    );
  });
});
