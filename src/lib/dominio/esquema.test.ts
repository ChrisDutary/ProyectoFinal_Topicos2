import { describe, expect, it } from "vitest";
import { crearAplicacion, crearMascota, crearVacunaCatalogo } from "./__fixtures__";
import { AVISO_REFERENCIAL, evaluarEsquema } from "./esquema";

const HOY = "2026-06-01";

// Catálogo de perro + una vacuna de gato que debe ignorarse.
const RABIA = crearVacunaCatalogo({ id: "rabia", nombre: "Antirrábica", edad_minima_semanas: 12 });
const DHPP = crearVacunaCatalogo({
  id: "dhpp",
  nombre: "Polivalente DHPP",
  edad_minima_semanas: 6,
  dosis_iniciales: 3,
  intervalo_inicial_semanas: 3,
});
const LEPTO = crearVacunaCatalogo({
  id: "lepto",
  nombre: "Leptospirosis",
  edad_minima_semanas: 8,
  dosis_iniciales: 2,
  intervalo_inicial_semanas: 3,
  obligatoria: false,
});
const BORDETELLA = crearVacunaCatalogo({
  id: "bordetella",
  nombre: "Bordetella",
  edad_minima_semanas: 8,
  obligatoria: false,
});
const FVRCP_GATO = crearVacunaCatalogo({ id: "fvrcp", nombre: "Triple felina", especie: "gato" });
const CATALOGO = [LEPTO, FVRCP_GATO, RABIA, BORDETELLA, DHPP];

/** Mascota adulta (nacida en 2024) para que todas las vacunas sean aplicables. */
const ADULTO = crearMascota({ id: "m1", fecha_nacimiento: "2024-01-01" });

function item(res: ReturnType<typeof evaluarEsquema>, id: string) {
  const encontrado = res.items.find((i) => i.vacuna.id === id);
  if (!encontrado) throw new Error(`No está ${id}`);
  return encontrado;
}

describe("evaluarEsquema", () => {
  it("exporta el aviso referencial", () => {
    expect(AVISO_REFERENCIAL).toMatch(/veterinario/);
  });

  it("ignora vacunas de otra especie y ordena obligatorias primero y luego por nombre", () => {
    const res = evaluarEsquema({ mascota: ADULTO, catalogo: CATALOGO, aplicadas: [], hoy: HOY });
    expect(res.items.map((i) => i.vacuna.id)).toEqual(["rabia", "dhpp", "bordetella", "lepto"]);
    expect(res.mascotaId).toBe("m1");
  });

  it("sin aplicaciones: obligatorias faltantes 'sin_aplicar' y opcionales 'opcional'", () => {
    const res = evaluarEsquema({ mascota: ADULTO, catalogo: CATALOGO, aplicadas: [], hoy: HOY });
    expect(item(res, "rabia")).toMatchObject({
      categoria: "faltante",
      motivo: "sin_aplicar",
      dosisAplicadas: 0,
      dosisRequeridas: 1,
      ultimaAplicacion: null,
      estado: null,
    });
    expect(item(res, "dhpp").dosisRequeridas).toBe(3);
    expect(item(res, "lepto").categoria).toBe("opcional");
    expect(item(res, "lepto").motivo).toBeUndefined();
    expect(res.porcentajeCumplimiento).toBe(0);
  });

  it("calcula la edad en semanas completas", () => {
    const res = evaluarEsquema({ mascota: ADULTO, catalogo: [], aplicadas: [], hoy: "2024-01-15" });
    expect(res.edadSemanas).toBe(2);
  });

  it("mascota menor a la edad mínima y sin aplicaciones → pendiente_por_edad", () => {
    // 10 semanas: DHPP (6) aplicable, rabia (12) pendiente
    const cachorro = crearMascota({ fecha_nacimiento: "2026-03-23" });
    const res = evaluarEsquema({ mascota: cachorro, catalogo: CATALOGO, aplicadas: [], hoy: HOY });
    expect(res.edadSemanas).toBe(10);
    expect(item(res, "rabia").categoria).toBe("pendiente_por_edad");
    expect(item(res, "dhpp").categoria).toBe("faltante");
    // pendientes por edad no cuentan en el divisor: 0 de 1 (solo DHPP)
    expect(res.porcentajeCumplimiento).toBe(0);
  });

  it("menor a la edad mínima pero CON aplicaciones se evalúa normalmente", () => {
    const cachorro = crearMascota({ fecha_nacimiento: "2026-03-23" });
    const ap = crearAplicacion({ vacuna_id: "rabia", fecha_aplicacion: "2026-05-20", proxima_fecha: "2027-05-20" });
    const res = evaluarEsquema({ mascota: cachorro, catalogo: [RABIA], aplicadas: [ap], hoy: HOY });
    expect(item(res, "rabia").categoria).toBe("aplicada");
  });

  it("serie completa y vigente → aplicada, con la última aplicación y su estado", () => {
    const aps = [
      crearAplicacion({ id: "d3", vacuna_id: "dhpp", fecha_aplicacion: "2026-02-12", proxima_fecha: "2027-02-12" }),
      crearAplicacion({ id: "d1", vacuna_id: "dhpp", fecha_aplicacion: "2026-01-01", proxima_fecha: "2026-01-22" }),
      crearAplicacion({ id: "d2", vacuna_id: "dhpp", fecha_aplicacion: "2026-01-22", proxima_fecha: "2026-02-12" }),
    ];
    const res = evaluarEsquema({ mascota: ADULTO, catalogo: [DHPP], aplicadas: aps, hoy: HOY });
    const dhpp = item(res, "dhpp");
    expect(dhpp.categoria).toBe("aplicada");
    expect(dhpp.dosisAplicadas).toBe(3);
    expect(dhpp.ultimaAplicacion?.id).toBe("d3");
    expect(dhpp.estado).toBe("al_dia");
    expect(res.porcentajeCumplimiento).toBe(100);
  });

  it("serie completa con última en estado 'proxima' sigue contando como aplicada", () => {
    const ap = crearAplicacion({ vacuna_id: "rabia", fecha_aplicacion: "2025-06-05", proxima_fecha: "2026-06-05" });
    const res = evaluarEsquema({ mascota: ADULTO, catalogo: [RABIA], aplicadas: [ap], hoy: HOY });
    expect(item(res, "rabia")).toMatchObject({ categoria: "aplicada", estado: "proxima" });
  });

  it("serie incompleta de obligatoria → faltante 'serie_incompleta'", () => {
    const aps = [
      crearAplicacion({ vacuna_id: "dhpp", fecha_aplicacion: "2026-05-01", proxima_fecha: "2026-05-22" }),
      crearAplicacion({ vacuna_id: "dhpp", fecha_aplicacion: "2026-05-22", proxima_fecha: "2026-06-12" }),
    ];
    const res = evaluarEsquema({ mascota: ADULTO, catalogo: [DHPP], aplicadas: aps, hoy: HOY });
    expect(item(res, "dhpp")).toMatchObject({
      categoria: "faltante",
      motivo: "serie_incompleta",
      dosisAplicadas: 2,
      estado: "proxima",
    });
  });

  it("serie completa con refuerzo vencido → faltante 'refuerzo_vencido'", () => {
    const ap = crearAplicacion({ vacuna_id: "rabia", fecha_aplicacion: "2025-01-01", proxima_fecha: "2026-01-01" });
    const res = evaluarEsquema({ mascota: ADULTO, catalogo: [RABIA], aplicadas: [ap], hoy: HOY });
    expect(item(res, "rabia")).toMatchObject({
      categoria: "faltante",
      motivo: "refuerzo_vencido",
      estado: "vencida",
    });
  });

  it("opcional aplicada y vigente → aplicada; opcional vencida → opcional", () => {
    const aps = [
      crearAplicacion({ vacuna_id: "bordetella", fecha_aplicacion: "2026-01-01", proxima_fecha: "2027-01-01" }),
      crearAplicacion({ vacuna_id: "lepto", fecha_aplicacion: "2024-01-01", proxima_fecha: "2024-01-22" }),
      crearAplicacion({ vacuna_id: "lepto", fecha_aplicacion: "2024-01-22", proxima_fecha: "2025-01-22" }),
    ];
    const res = evaluarEsquema({ mascota: ADULTO, catalogo: [BORDETELLA, LEPTO], aplicadas: aps, hoy: HOY });
    expect(item(res, "bordetella").categoria).toBe("aplicada");
    expect(item(res, "lepto").categoria).toBe("opcional");
    expect(item(res, "lepto").motivo).toBeUndefined();
    // sin obligatorias → divisor 0 → 100
    expect(res.porcentajeCumplimiento).toBe(100);
  });

  it("estado y vigencia salen de la ÚLTIMA aplicación (un refuerzo reciente reemplaza a una vencida)", () => {
    const aps = [
      crearAplicacion({ id: "vieja", vacuna_id: "rabia", fecha_aplicacion: "2024-01-01", proxima_fecha: "2025-01-01" }),
      crearAplicacion({ id: "nueva", vacuna_id: "rabia", fecha_aplicacion: "2026-01-01", proxima_fecha: "2027-01-01" }),
    ];
    const res = evaluarEsquema({ mascota: ADULTO, catalogo: [RABIA], aplicadas: aps, hoy: HOY });
    expect(item(res, "rabia")).toMatchObject({ categoria: "aplicada", dosisAplicadas: 2, estado: "al_dia" });
    expect(item(res, "rabia").ultimaAplicacion?.id).toBe("nueva");
  });

  it("ignora aplicaciones de otras mascotas", () => {
    const ajena = crearAplicacion({ mascota_id: "otra", vacuna_id: "rabia", proxima_fecha: "2027-01-01" });
    const res = evaluarEsquema({ mascota: ADULTO, catalogo: [RABIA], aplicadas: [ajena], hoy: HOY });
    expect(item(res, "rabia").categoria).toBe("faltante");
  });

  it("porcentaje redondeado: 1 de 3 obligatorias → 33; 2 de 3 → 67", () => {
    const extra = crearVacunaCatalogo({ id: "extra", nombre: "Zeta", edad_minima_semanas: 0 });
    const catalogo = [RABIA, DHPP, extra];
    const vigenteRabia = crearAplicacion({ vacuna_id: "rabia", proxima_fecha: "2027-01-01" });
    const vigenteExtra = crearAplicacion({ vacuna_id: "extra", proxima_fecha: "2027-01-01" });
    expect(
      evaluarEsquema({ mascota: ADULTO, catalogo, aplicadas: [vigenteRabia], hoy: HOY }).porcentajeCumplimiento,
    ).toBe(33);
    expect(
      evaluarEsquema({ mascota: ADULTO, catalogo, aplicadas: [vigenteRabia, vigenteExtra], hoy: HOY })
        .porcentajeCumplimiento,
    ).toBe(67);
  });

  it("todas las obligatorias pendientes por edad → divisor 0 → 100", () => {
    const recienNacido = crearMascota({ fecha_nacimiento: "2026-05-25" });
    const res = evaluarEsquema({ mascota: recienNacido, catalogo: [RABIA, DHPP], aplicadas: [], hoy: HOY });
    expect(res.items.every((i) => i.categoria === "pendiente_por_edad")).toBe(true);
    expect(res.porcentajeCumplimiento).toBe(100);
  });
});
