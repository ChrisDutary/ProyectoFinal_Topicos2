import { describe, expect, it } from "vitest";
import { aNumeroOpcional, esUuid, restarAnios, vacioANull } from "./comun";

describe("utilidades de validación", () => {
  it("vacioANull", () => {
    expect(vacioANull(undefined)).toBeNull();
    expect(vacioANull("  ")).toBeNull();
    expect(vacioANull(" a ")).toBe("a");
    expect(vacioANull(3)).toBe(3);
  });

  it("aNumeroOpcional acepta coma y punto, deja pasar lo no numérico", () => {
    expect(aNumeroOpcional("4,5")).toBe(4.5);
    expect(aNumeroOpcional("10")).toBe(10);
    expect(aNumeroOpcional("")).toBeNull();
    expect(aNumeroOpcional("abc")).toBe("abc");
  });

  it("restarAnios", () => {
    expect(restarAnios("2026-06-15", 30)).toBe("1996-06-15");
    expect(restarAnios("2024-02-29", 1)).toBe("2023-02-29");
  });

  it("esUuid", () => {
    expect(esUuid("3f1c2b5e-8a4d-4c1e-9b2a-1d2e3f4a5b6c")).toBe(true);
    expect(esUuid("x")).toBe(false);
    expect(esUuid(null)).toBe(false);
  });
});
