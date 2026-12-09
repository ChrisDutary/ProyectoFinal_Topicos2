import { describe, expect, it } from "vitest";
import { crearDatos, HOY } from "./__fixtures__";
import { construirCarnet } from "./carnet";
import { construirInforme } from "./informes";
import { INFORMES } from "./parametros";
import {
  documentoDeInforme,
  fichaCarnet,
  seccionesCarnet,
  seccionesDeInforme,
  textoEmision,
} from "./tablas";

const datos = crearDatos();
const vacios = crearDatos({ mascotas: [], aplicaciones: [] });

describe("seccionesDeInforme", () => {
  it("cada fila tiene tantas celdas como columnas (todos los informes)", () => {
    for (const meta of INFORMES) {
      for (const d of [datos, vacios]) {
        const secciones = seccionesDeInforme(construirInforme(meta.id, d, {}, HOY, 90));
        expect(secciones.length).toBeGreaterThan(0);
        for (const s of secciones) {
          for (const fila of s.filas) expect(fila).toHaveLength(s.columnas.length);
          if (s.anchos) expect(s.anchos).toHaveLength(s.columnas.length);
        }
      }
    }
  });

  it("historial formatea fechas, costo, guiones y estado", () => {
    const [firulais] = seccionesDeInforme(construirInforme("historial", datos, {}, HOY, 30));
    expect(firulais.titulo).toBe("Firulais");
    const a2 = firulais.filas.find((f) => f[0] === "10/01/2025")!;
    expect(a2).toEqual(["10/01/2025", "Antirrábica", "Clínica Sol", "L-77", "B/. 15.50", "10/01/2026", "Vencida"]);
    const a1 = firulais.filas.find((f) => f[0] === "10/01/2024")!;
    expect(a1[3]).toBe("—");
    expect(a1[6]).toBe("Reemplazada");
  });

  it("faltantes incluye motivo y pendientes por edad", () => {
    const secciones = seccionesDeInforme(construirInforme("faltantes", datos, {}, HOY, 30));
    expect(secciones[0].titulo).toBe("Firulais · cumplimiento 50 %");
    expect(secciones[0].filas[0]).toEqual(["Antirrábica", "Rabia", "Refuerzo vencido"]);
    expect(secciones[2].filas[0][2]).toBe("Pendiente por edad (desde 8 semanas)");
  });

  it("próximas, vencidas, cumplimiento, gastos y veterinarias", () => {
    const prox = seccionesDeInforme(construirInforme("proximas", datos, {}, HOY, 90))[0];
    expect(prox.filas[0]).toEqual(["25/06/2026", "Firulais", "Polivalente DHPP", "En 10 días", "Próxima"]);
    const venc = seccionesDeInforme(construirInforme("vencidas", datos, {}, HOY, 30))[0];
    expect(venc.filas[0][3]).toBe("156");
    const cum = seccionesDeInforme(construirInforme("cumplimiento", datos, {}, HOY, 30))[0];
    expect(cum.filas[2]).toEqual(["Ñoño", "Gato", "0", "0", "0", "100 %"]);
    expect(cum.pie).toBe("Promedio: 83 %");
    const gastos = seccionesDeInforme(construirInforme("gastos", datos, {}, HOY, 30));
    expect(gastos.map((s) => s.titulo)).toEqual(["Gasto por mascota", "Gasto por mes", "Gasto por año"]);
    expect(gastos[0].pie).toBe("Total: B/. 130.50 (2 aplicación(es) sin costo no se suman)");
    const vets = seccionesDeInforme(construirInforme("veterinarias", datos, {}, HOY, 30))[0];
    expect(vets.filas[0]).toEqual(["Clínica Sol", "3", "Firulais, Luna"]);
  });

  it("sin datos devuelve secciones vacías con mensaje", () => {
    const [h] = seccionesDeInforme(construirInforme("historial", vacios, {}, HOY, 30));
    expect(h.filas).toEqual([]);
    expect(h.vacio).toBe("Sin resultados.");
    const cum = seccionesDeInforme(construirInforme("cumplimiento", vacios, {}, HOY, 30))[0];
    expect(cum.pie).toBeUndefined();
    const gastos = seccionesDeInforme(construirInforme("gastos", vacios, {}, HOY, 30))[0];
    expect(gastos.pie).toBe("Total: B/. 0.00");
  });
});

describe("documentoDeInforme", () => {
  it("usa la descripción de filtros o, si no hay, la del informe", () => {
    const inf = construirInforme("gastos", datos, {}, HOY, 30);
    expect(documentoDeInforme(inf, "Mascota: todas").subtitulo).toBe("Mascota: todas");
    const doc = documentoDeInforme(inf, "");
    expect(doc.titulo).toBe("Informe: Gastos");
    expect(doc.subtitulo).toMatch(/Total gastado/);
  });
});

describe("carnet", () => {
  it("ficha y secciones", () => {
    const c = construirCarnet(datos, "m1", HOY)!;
    const ficha = Object.fromEntries(fichaCarnet(c));
    expect(ficha).toMatchObject({
      Nombre: "Firulais",
      Especie: "Perro",
      Raza: "Mestizo",
      Nacimiento: "01/01/2024",
      Peso: "12.5 kg",
      Cumplimiento: "50 %",
      "Gasto total": "B/. 100.50",
    });
    const [hist, prox, falt] = seccionesCarnet(c);
    expect(hist.filas).toHaveLength(6);
    expect(prox.filas[0]).toEqual(["Antirrábica", "10/01/2026", "Hace 156 días", "Vencida"]);
    expect(falt.filas[0][2]).toBe("Refuerzo vencido");
  });

  it("mascota sin datos opcionales", () => {
    const c = construirCarnet(datos, "m2", HOY)!;
    const ficha = Object.fromEntries(fichaCarnet(c));
    expect(ficha.Raza).toBe("—");
    expect(ficha.Peso).toBe("—");
    expect(ficha.Edad).toBe("6 semanas");
    const [, , falt] = seccionesCarnet(c);
    expect(falt.filas[0][2]).toMatch(/Pendiente por edad/);
  });

  it("textoEmision", () => {
    expect(textoEmision("2026-12-08")).toBe("Emitido el 08/12/2026");
  });
});
