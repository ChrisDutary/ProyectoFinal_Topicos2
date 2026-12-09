import { describe, expect, it } from "vitest";
import { esquemaFiltrosReporte, parsearFiltrosReporte } from "./reportes";

const MASCOTA = "3f1c2b5e-8a4d-4c1e-9b2a-1d2e3f4a5b6c";
const VACUNA = "7a8b9c0d-1e2f-4a3b-8c4d-5e6f7a8b9c0d";

describe("filtros de reportes", () => {
  it("sin filtros devuelve objeto vacío", () => {
    expect(parsearFiltrosReporte({})).toEqual({ filtros: {} });
  });

  it("ignora strings vacíos y toma el primer valor de arreglos", () => {
    const r = parsearFiltrosReporte({
      mascotaId: [MASCOTA, "otro"],
      vacunaId: "",
      desde: "2026-01-01",
      hasta: "  ",
    });
    expect(r).toEqual({ filtros: { mascotaId: MASCOTA, desde: "2026-01-01" } });
  });

  it("acepta todos los filtros con desde = hasta", () => {
    const r = parsearFiltrosReporte({
      mascotaId: MASCOTA,
      vacunaId: VACUNA,
      desde: "2026-03-01",
      hasta: "2026-03-01",
    });
    expect(r.errores).toBeUndefined();
    expect(r.filtros).toEqual({
      mascotaId: MASCOTA,
      vacunaId: VACUNA,
      desde: "2026-03-01",
      hasta: "2026-03-01",
    });
  });

  it("rechaza desde > hasta (error en 'hasta') y descarta hasta", () => {
    const entrada = { desde: "2026-05-01", hasta: "2026-04-01" };
    expect(esquemaFiltrosReporte.safeParse(entrada).success).toBe(false);
    const r = parsearFiltrosReporte(entrada);
    expect(r.errores?.hasta).toBeDefined();
    expect(r.filtros).toEqual({ desde: "2026-05-01" });
  });

  it("descarta solo los campos inválidos", () => {
    const r = parsearFiltrosReporte({ mascotaId: "no-uuid", vacunaId: VACUNA, desde: "2026-02-31" });
    expect(r.errores?.mascotaId).toBeDefined();
    expect(r.errores?.desde).toBeDefined();
    expect(r.filtros).toEqual({ vacunaId: VACUNA });
  });
});
