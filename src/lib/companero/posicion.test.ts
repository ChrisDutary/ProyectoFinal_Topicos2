import { describe, expect, it } from "vitest";
import {
  MARGEN_BORDE,
  RESERVA_NAV_MOVIL,
  leerPosicion,
  limitarPosicion,
  orientacion,
  serializarPosicion,
  superaUmbral,
} from "./posicion";

const MOVIL = { ancho: 390, alto: 844 };
const ESCRITORIO = { ancho: 1280, alto: 800 };
const BOTON = { ancho: 52, alto: 52 };

describe("limitarPosicion", () => {
  it("deja igual una posición válida", () => {
    expect(limitarPosicion({ derecha: 100, abajo: 200 }, ESCRITORIO, BOTON)).toEqual({ derecha: 100, abajo: 200 });
  });

  it("no deja salir el botón por la derecha ni por abajo", () => {
    expect(limitarPosicion({ derecha: -50, abajo: -50 }, ESCRITORIO, BOTON)).toEqual({
      derecha: MARGEN_BORDE,
      abajo: MARGEN_BORDE,
    });
  });

  it("no deja salir el botón por la izquierda ni por arriba", () => {
    expect(limitarPosicion({ derecha: 5000, abajo: 5000 }, ESCRITORIO, BOTON)).toEqual({
      derecha: ESCRITORIO.ancho - BOTON.ancho - MARGEN_BORDE,
      abajo: ESCRITORIO.alto - BOTON.alto - MARGEN_BORDE,
    });
  });

  it("en celular no tapa la barra de navegación inferior", () => {
    expect(limitarPosicion({ derecha: 20, abajo: 0 }, MOVIL, BOTON).abajo).toBe(RESERVA_NAV_MOVIL + MARGEN_BORDE);
  });

  it("redondea a píxeles enteros", () => {
    expect(limitarPosicion({ derecha: 100.6, abajo: 200.2 }, ESCRITORIO, BOTON)).toEqual({ derecha: 101, abajo: 200 });
  });

  it("aguanta ventanas más pequeñas que el botón", () => {
    const r = limitarPosicion({ derecha: 30, abajo: 30 }, { ancho: 40, alto: 40 }, BOTON);
    expect(r.derecha).toBeGreaterThanOrEqual(MARGEN_BORDE);
    expect(r.abajo).toBeGreaterThanOrEqual(MARGEN_BORDE);
  });
});

describe("superaUmbral", () => {
  it("un toque con temblor pequeño no es arrastre", () => {
    expect(superaUmbral(2, 3)).toBe(false);
  });
  it("un movimiento claro sí es arrastre", () => {
    expect(superaUmbral(0, 10)).toBe(true);
    expect(superaUmbral(-6, 0)).toBe(true);
  });
});

describe("orientacion", () => {
  it("en la esquina inferior derecha abre hacia arriba y alineado a la derecha", () => {
    const o = orientacion({ derecha: 24, abajo: 24 }, ESCRITORIO, BOTON);
    expect(o.vertical).toBe("arriba");
    expect(o.horizontal).toBe("derecha");
    expect(o.altoDisponible).toBe(ESCRITORIO.alto - 24 - BOTON.alto - 12 - MARGEN_BORDE);
  });

  it("en la esquina superior izquierda abre hacia abajo y alineado a la izquierda", () => {
    const pos = { derecha: ESCRITORIO.ancho - 80, abajo: ESCRITORIO.alto - 80 };
    const o = orientacion(pos, ESCRITORIO, BOTON);
    expect(o.vertical).toBe("abajo");
    expect(o.horizontal).toBe("izquierda");
    expect(o.altoDisponible).toBe(pos.abajo - 12 - MARGEN_BORDE);
  });

  it("en celular descuenta la barra inferior al abrir hacia abajo", () => {
    const pos = { derecha: 20, abajo: MOVIL.alto - 100 };
    expect(orientacion(pos, MOVIL, BOTON).altoDisponible).toBe(pos.abajo - 12 - MARGEN_BORDE - RESERVA_NAV_MOVIL);
  });

  it("el ancho disponible no deja que el panel se salga por el otro lado", () => {
    // Botón a la izquierda en celular: el panel arranca en su borde izquierdo.
    const izq = { derecha: 266, abajo: 280 };
    const izquierda = MOVIL.ancho - izq.derecha - BOTON.ancho;
    expect(izquierda + orientacion(izq, MOVIL, BOTON).anchoDisponible).toBe(MOVIL.ancho - MARGEN_BORDE);
    // Botón a la derecha: el panel termina en su borde derecho.
    const der = { derecha: 24, abajo: 24 };
    expect(orientacion(der, MOVIL, BOTON).anchoDisponible).toBe(MOVIL.ancho - 24 - MARGEN_BORDE);
  });

  it("nunca da un ancho menor a 200 px", () => {
    // Ventana muy angosta (300 px) y botón casi al centro, del lado izquierdo.
    expect(orientacion({ derecha: 128, abajo: 300 }, { ancho: 300, alto: 700 }, BOTON).anchoDisponible).toBe(200);
  });

  it("nunca da un alto disponible menor a 160 px", () => {
    expect(orientacion({ derecha: 20, abajo: 110 }, { ancho: 800, alto: 300 }, BOTON).altoDisponible).toBe(160);
  });
});

describe("leerPosicion / serializarPosicion", () => {
  it("ida y vuelta", () => {
    expect(leerPosicion(serializarPosicion({ derecha: 10.4, abajo: 99.6 }))).toEqual({ derecha: 10, abajo: 100 });
  });
  it.each([null, "", "no-json", "null", "[]", '{"derecha":1}', '{"derecha":"1","abajo":2}', '{"derecha":1e999,"abajo":2}'])(
    "devuelve null con datos inválidos: %s",
    (texto) => {
      expect(leerPosicion(texto)).toBeNull();
    },
  );
});
