import { describe, expect, it } from "vitest";
import { crearDetalle, crearMascota } from "@/lib/dominio/__fixtures__";
import {
  fraseEstado,
  hrefRegistrarDosis,
  hrefRegistrarVacuna,
  pendientesInicio,
  resumenMascotas,
  textoPlazo,
} from "./resumen";

const HOY = "2026-06-10";

const ids = (lista: { id: string }[]) => lista.map((a) => a.id);

describe("pendientesInicio", () => {
  const datos = [
    crearDetalle({ id: "lejana", vacuna_id: "v1", proxima_fecha: "2026-07-30" }),
    crearDetalle({ id: "semana", vacuna_id: "v2", proxima_fecha: "2026-06-15" }),
    crearDetalle({ id: "hoy", vacuna_id: "v3", proxima_fecha: "2026-06-10" }),
    crearDetalle({ id: "limite", vacuna_id: "v4", proxima_fecha: "2026-06-17" }),
    crearDetalle({ id: "fuera", vacuna_id: "v5", proxima_fecha: "2026-06-18" }),
    crearDetalle({ id: "vencida-reciente", vacuna_id: "v6", proxima_fecha: "2026-06-09" }),
    crearDetalle({ id: "vencida-vieja", vacuna_id: "v7", proxima_fecha: "2026-05-01" }),
  ];

  it("pone vencidas primero (más atrasadas antes) y luego las de los próximos 7 días", () => {
    expect(ids(pendientesInicio(datos, HOY))).toEqual([
      "vencida-vieja",
      "vencida-reciente",
      "hoy",
      "semana",
      "limite",
    ]);
  });

  it("recorta al máximo indicado", () => {
    expect(ids(pendientesInicio(datos, HOY, 2))).toEqual(["vencida-vieja", "vencida-reciente"]);
    expect(pendientesInicio(datos, HOY, 0)).toEqual([]);
  });

  it("ignora dosis reemplazadas por una aplicación más reciente", () => {
    const serie = [
      crearDetalle({ id: "vieja", vacuna_id: "v1", fecha_aplicacion: "2025-01-01", proxima_fecha: "2026-01-01" }),
      crearDetalle({ id: "nueva", vacuna_id: "v1", fecha_aplicacion: "2026-01-02", proxima_fecha: "2027-01-02" }),
    ];
    expect(pendientesInicio(serie, HOY)).toEqual([]);
  });
});

describe("fraseEstado", () => {
  it("verde cuando no hay nada pendiente", () => {
    expect(fraseEstado([], HOY)).toEqual({ tono: "ok", texto: "Tus mascotas están al día" });
    expect(fraseEstado([crearDetalle({ proxima_fecha: "2026-06-30" })], HOY).tono).toBe("ok");
  });

  it("ámbar con dosis en los próximos 7 días (singular y plural)", () => {
    expect(fraseEstado([crearDetalle({ proxima_fecha: "2026-06-12" })], HOY)).toEqual({
      tono: "aviso",
      texto: "Tienes 1 vacuna próxima esta semana",
    });
    const dos = [
      crearDetalle({ vacuna_id: "v1", proxima_fecha: "2026-06-12" }),
      crearDetalle({ vacuna_id: "v2", proxima_fecha: "2026-06-17" }),
    ];
    expect(fraseEstado(dos, HOY).texto).toBe("Tienes 2 vacunas próximas esta semana");
  });

  it("rojo si hay vencidas, aunque también haya próximas", () => {
    const datos = [
      crearDetalle({ vacuna_id: "v1", proxima_fecha: "2026-06-01" }),
      crearDetalle({ vacuna_id: "v2", proxima_fecha: "2026-06-12" }),
    ];
    expect(fraseEstado(datos, HOY)).toEqual({ tono: "peligro", texto: "Tienes 1 vacuna vencida" });
    datos.push(crearDetalle({ vacuna_id: "v3", proxima_fecha: "2026-01-01" }));
    expect(fraseEstado(datos, HOY).texto).toBe("Tienes 2 vacunas vencidas");
  });
});

describe("textoPlazo", () => {
  it("describe el plazo en palabras", () => {
    expect(textoPlazo(0)).toBe("Hoy");
    expect(textoPlazo(1)).toBe("Mañana");
    expect(textoPlazo(5)).toBe("En 5 días");
    expect(textoPlazo(-1)).toBe("Venció ayer");
    expect(textoPlazo(-12)).toBe("Venció hace 12 días");
  });
});

describe("resumenMascotas", () => {
  const firulais = crearMascota({ id: "m1", nombre: "Firulais" });
  const michi = crearMascota({ id: "m2", nombre: "Michi", especie: "gato" });
  const rocky = crearMascota({ id: "m3", nombre: "Rocky" });

  it("toma el peor estado y la dosis más temprana de cada mascota", () => {
    const datos = [
      crearDetalle({ id: "a", mascota_id: "m1", vacuna_id: "v1", proxima_fecha: "2026-12-01" }),
      crearDetalle({ id: "b", mascota_id: "m1", vacuna_id: "v2", proxima_fecha: "2026-06-01" }),
      crearDetalle({ id: "c", mascota_id: "m2", vacuna_id: "v1", proxima_fecha: "2026-06-20" }),
      crearDetalle({ id: "d", mascota_id: "m2", vacuna_id: "v2", proxima_fecha: "2027-01-01" }),
    ];
    const r = resumenMascotas([firulais, michi, rocky], datos, HOY);
    expect(r.map((x) => x.mascota.id)).toEqual(["m1", "m2", "m3"]);
    expect(r[0]).toMatchObject({ estado: "vencida", proxima: { id: "b" } });
    expect(r[1]).toMatchObject({ estado: "proxima", proxima: { id: "c" } });
    expect(r[2]).toEqual({ mascota: rocky, estado: null, proxima: null });
  });

  it("al día cuando todas sus vacunas están lejos", () => {
    const datos = [crearDetalle({ mascota_id: "m1", proxima_fecha: "2027-01-01" })];
    expect(resumenMascotas([firulais], datos, HOY)[0].estado).toBe("al_dia");
  });
});

describe("enlaces", () => {
  it("registrar vacuna va directo con una sola mascota y a la lista con varias", () => {
    expect(hrefRegistrarVacuna([{ id: "m1" }])).toBe("/mascotas/m1/vacunas/nueva");
    expect(hrefRegistrarVacuna([{ id: "m1" }, { id: "m2" }])).toBe("/mascotas");
    expect(hrefRegistrarVacuna([])).toBe("/mascotas");
  });

  it("registrar dosis preselecciona la vacuna", () => {
    expect(hrefRegistrarDosis({ mascota_id: "m1", vacuna_id: "v-rabia" })).toBe(
      "/mascotas/m1/vacunas/nueva?vacuna=v-rabia",
    );
  });
});
