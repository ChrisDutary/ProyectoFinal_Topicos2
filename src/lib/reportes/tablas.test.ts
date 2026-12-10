import { describe, expect, it } from "vitest";
import { crearDatos, HOY } from "./__fixtures__";
import { construirCarnet } from "./carnet";
import { construirReporteMascotas } from "./resumen";
import { documentoReporte, fichaCarnet, seccionesCarnet, textoEmision } from "./tablas";

const datos = crearDatos();

describe("documentoReporte", () => {
  const doc = documentoReporte(construirReporteMascotas(datos, HOY));

  it("título, subtítulo, frase e indicadores", () => {
    expect(doc.titulo).toBe("Reporte de vacunación");
    expect(doc.subtitulo).toBe("Todas las mascotas · Todo el historial");
    expect(doc.resumen).toMatch(/^Tienes 3 mascotas\./);
    expect(doc.indicadores).toEqual([
      ["Vencidas", "1"],
      ["Sin aplicar", "0"],
      ["Próximos 15 días", "1"],
      ["Gasto del período", "B/. 130.50"],
    ]);
  });

  it("cada fila tiene tantas celdas como columnas", () => {
    const vacios = documentoReporte(construirReporteMascotas(crearDatos({ aplicaciones: [] }), HOY));
    for (const d of [doc, vacios]) {
      const secciones = [...d.generales, ...d.mascotas.flatMap((m) => m.secciones)];
      for (const s of secciones) {
        for (const fila of s.filas) expect(fila).toHaveLength(s.columnas.length);
        expect(s.anchos).toHaveLength(s.columnas.length);
      }
    }
  });

  it("bloque de una mascota: línea, protección, pendientes, próximas, historial y gasto", () => {
    const [firulais, , nono] = doc.mascotas;
    expect(firulais.nombre).toBe("Firulais");
    expect(firulais.linea).toBe("Perro · Mestizo · 2 años");
    expect(firulais.proteccion).toBe("Protección: 50 %. Le falta 1 vacuna esencial.");
    const [ahora, proximas, historial] = firulais.secciones;
    expect(ahora.filas[0]).toEqual([
      "Antirrábica",
      "Vencida",
      "Le toca el refuerzo desde el 10/01/2026 (hace 156 días). Protege contra: Rabia.",
    ]);
    expect(proximas.filas[0]).toEqual(["Polivalente DHPP", "Refuerzo", "25/06/2026", "En 10 días", "Próxima"]);
    expect(historial.titulo).toBe("Historial (todo el historial)");
    expect(historial.filas[0]).toEqual(["01/03/2026", "Leptospirosis", "Sin especificar", "B/. 20.00"]);
    expect(historial.filas.find((f) => f[0] === "22/03/2024")?.[3]).toBe("—");
    expect(firulais.gasto).toBe(
      "Gasto en vacunas: B/. 100.50 (2024: B/. 65.00 · 2025: B/. 15.50 · 2026: B/. 20.00). 1 vacuna sin costo registrado",
    );
    expect(nono.linea).toBe("Gato · 6 semanas");
    expect(nono.proteccion).toBe("Protección: Aún es muy joven para sus vacunas esenciales.");
    expect(nono.secciones[0].filas).toEqual([]);
    expect(nono.secciones[0].pie).toBe("Cuando tenga la edad: Triple felina (desde 8 semanas).");
    expect(nono.gasto).toBe("Gasto en vacunas: B/. 0.00");
  });

  it("sin aplicar y generales", () => {
    const d = documentoReporte(construirReporteMascotas(crearDatos({ aplicaciones: [] }), HOY, { mascotaId: "m3", periodo: "anio" }));
    expect(d.subtitulo).toBe("Solo Luna · Año 2026");
    expect(d.mascotas[0].secciones[0].filas[0][1]).toBe("Sin aplicar");
    expect(d.generales[0].filas).toEqual([]);
    expect(d.generales[0].pie).toBe("Total: B/. 0.00");
    const [gasto, vets] = doc.generales;
    expect(gasto.filas[0]).toEqual(["ene 2024", "B/. 15.00"]);
    expect(vets.filas[0]).toEqual(["Clínica Sol", "3", "Firulais, Luna"]);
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
    const a2 = hist.filas.find((f) => f[0] === "10/01/2025")!;
    expect(a2).toEqual(["10/01/2025", "Antirrábica", "Clínica Sol", "L-77", "B/. 15.50", "10/01/2026", "Vencida"]);
    expect(hist.filas.find((f) => f[0] === "10/01/2024")![6]).toBe("Reemplazada");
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
