import { describe, expect, it } from "vitest";
import { edadLegible, mesesCompletos } from "./edad";

describe("mesesCompletos", () => {
  it("cuenta meses completos", () => {
    expect(mesesCompletos("2024-01-15", "2024-03-15")).toBe(2);
    expect(mesesCompletos("2024-01-15", "2024-03-14")).toBe(1);
  });
  it("fin de mes: 31-ene → 29-feb cuenta como 1 mes", () => {
    expect(mesesCompletos("2024-01-31", "2024-02-29")).toBe(1);
    expect(mesesCompletos("2024-01-31", "2024-02-28")).toBe(0);
  });
  it("nunca negativo", () => {
    expect(mesesCompletos("2025-01-01", "2024-01-01")).toBe(0);
  });
});

describe("edadLegible", () => {
  const hoy = "2026-12-08";
  it("recién nacido", () => {
    expect(edadLegible("2026-12-05", hoy)).toBe("Recién nacido");
    expect(edadLegible("2027-01-01", hoy)).toBe("Recién nacido");
  });
  it("en semanas por debajo de 16", () => {
    expect(edadLegible("2026-12-01", hoy)).toBe("1 semana");
    expect(edadLegible("2026-09-29", hoy)).toBe("10 semanas");
  });
  it("en meses por debajo de 1 año", () => {
    expect(edadLegible("2026-07-08", hoy)).toBe("5 meses");
    expect(edadLegible("2026-01-09", hoy)).toBe("10 meses");
  });
  it("años y meses", () => {
    expect(edadLegible("2024-09-08", hoy)).toBe("2 años 3 meses");
    expect(edadLegible("2025-12-08", hoy)).toBe("1 año");
    expect(edadLegible("2023-12-01", hoy)).toBe("3 años");
    expect(edadLegible("2025-11-08", hoy)).toBe("1 año 1 mes");
  });
});
