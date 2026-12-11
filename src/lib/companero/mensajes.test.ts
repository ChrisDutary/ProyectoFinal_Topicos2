import { describe, expect, it } from "vitest";
import {
  MAX_NECESIDADES_AL_ABRIR,
  elegir,
  etiquetaAccion,
  etiquetaNecesidad,
  fraseFeliz,
  fraseNecesidad,
  fraseOcasional,
  mensajesAlAbrir,
  respuestaAccion,
  saludo,
  mensajeBienvenida,
  textoAvisoVacuna,
  todasLasFrases,
  type AvisoVacuna,
} from "./mensajes";
import { NECESIDADES, type ValoresNecesidades } from "./necesidades";

const primero = () => 0;
const ultimo = () => 0.9999;
const BIEN: ValoresNecesidades = { comida: 90, actividad: 90, higiene: 90, carino: 90 };

describe("saludo", () => {
  it("perro ladra y gato maúlla", () => {
    expect(saludo("perro")).toBe("¡Woof!");
    expect(saludo("gato")).toBe("¡Miau!");
  });
});

describe("mensajeBienvenida", () => {
  it("empieza con el saludo de su especie e invita a tocar", () => {
    for (const primeraVez of [true, false]) {
      expect(mensajeBienvenida("perro", primeraVez)).toMatch(/^¡Woof! Tócame/);
      expect(mensajeBienvenida("gato", primeraVez)).toMatch(/^¡Miau! Tócame/);
    }
  });
  it("solo la primera vez explica que se puede arrastrar", () => {
    expect(mensajeBienvenida("perro", true)).toContain("arrastrarme");
    expect(mensajeBienvenida("perro", false)).not.toContain("arrastrarme");
  });
});

describe("etiquetas", () => {
  it("cambian según la especie", () => {
    expect(etiquetaAccion("actividad", "perro")).toBe("Pasear");
    expect(etiquetaAccion("actividad", "gato")).toBe("Jugar");
    expect(etiquetaAccion("higiene", "perro")).toBe("Bañar");
    expect(etiquetaAccion("higiene", "gato")).toBe("Cepillar");
    expect(etiquetaAccion("comida", "gato")).toBe("Dar de comer");
    expect(etiquetaAccion("carino", "perro")).toBe("Acariciar");
    expect(etiquetaNecesidad("actividad", "perro")).toBe("Paseo");
    expect(etiquetaNecesidad("actividad", "gato")).toBe("Juego");
    expect(etiquetaNecesidad("higiene", "perro")).toBe("Baño");
    expect(etiquetaNecesidad("higiene", "gato")).toBe("Aseo");
    expect(etiquetaNecesidad("comida", "perro")).toBe("Comida");
    expect(etiquetaNecesidad("carino", "gato")).toBe("Cariño");
  });
});

describe("elegir", () => {
  it("usa la función aleatoria inyectada", () => {
    expect(elegir(["a", "b", "c"], primero)).toBe("a");
    expect(elegir(["a", "b", "c"], () => 0.5)).toBe("b");
    expect(elegir(["a", "b", "c"], ultimo)).toBe("c");
  });

  it("acota valores fuera de [0, 1)", () => {
    expect(elegir(["a", "b"], () => 1)).toBe("b");
    expect(elegir(["a", "b"], () => -1)).toBe("a");
  });

  it("falla con una lista vacía", () => {
    expect(() => elegir([], primero)).toThrow();
  });
});

describe("frases", () => {
  it("hay frases para cada especie y necesidad", () => {
    for (const especie of ["perro", "gato"] as const) {
      for (const n of NECESIDADES) {
        expect(fraseNecesidad(especie, n, primero)).not.toBe("");
        expect(respuestaAccion(especie, n, ultimo)).not.toBe("");
      }
      expect(fraseFeliz(especie, primero)).not.toBe("");
    }
  });

  it("incluye las frases pedidas", () => {
    const todas = todasLasFrases();
    expect(todas).toContain("Ya me toca bañarme, ¡huelo a aventura!");
    expect(todas).toContain("¡Es hora de pasear!");
    expect(todas).toContain("Tengo hambre…");
    expect(todas).toContain("Necesito salir al baño.");
    expect(todas).toContain("Limpia mi arenero, porfa.");
    expect(todas).toContain("¿Jugamos con la varita?");
  });

  it("ninguna frase tiene emojis ni está vacía", () => {
    for (const f of todasLasFrases()) {
      expect(f.trim()).not.toBe("");
      expect(f).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });
});

describe("textoAvisoVacuna", () => {
  const base: AvisoVacuna = { vacuna: "Rabia", estado: "vencida", diasRestantes: -3 };
  it("vencida", () => {
    expect(textoAvisoVacuna(base)).toBe("¡Me toca la vacuna Rabia! Se venció hace 3 días.");
    expect(textoAvisoVacuna({ ...base, diasRestantes: -1 })).toBe(
      "¡Me toca la vacuna Rabia! Se venció hace 1 día.",
    );
  });
  it("próxima", () => {
    expect(textoAvisoVacuna({ ...base, estado: "proxima", diasRestantes: 0 })).toBe("¡Hoy me toca la vacuna Rabia!");
    expect(textoAvisoVacuna({ ...base, estado: "proxima", diasRestantes: 1 })).toBe(
      "¡Me toca la vacuna Rabia mañana!",
    );
    expect(textoAvisoVacuna({ ...base, estado: "proxima", diasRestantes: 10 })).toBe(
      "¡Me toca la vacuna Rabia en 10 días!",
    );
  });
});

describe("mensajesAlAbrir", () => {
  it("con todo bien: saludo y frase feliz", () => {
    const m = mensajesAlAbrir({ mascotaId: "m1", especie: "perro", valores: BIEN, avisos: [], aleatorio: primero });
    expect(m.map((x) => x.tipo)).toEqual(["saludo", "feliz"]);
    expect(m[0].texto).toBe("¡Woof!");
  });

  it("pide primero la necesidad más baja y como máximo dos", () => {
    const valores: ValoresNecesidades = { comida: 50, actividad: 10, higiene: 20, carino: 40 };
    const m = mensajesAlAbrir({ mascotaId: "m1", especie: "gato", valores, avisos: [], aleatorio: primero });
    const necesidades = m.filter((x) => x.tipo === "necesidad");
    expect(necesidades).toHaveLength(MAX_NECESIDADES_AL_ABRIR);
    expect(necesidades[0].texto).toBe(fraseNecesidad("gato", "actividad", primero));
    expect(necesidades[1].texto).toBe(fraseNecesidad("gato", "higiene", primero));
    expect(m.some((x) => x.tipo === "feliz")).toBe(false);
    expect(m[0].texto).toBe("¡Miau!");
  });

  it("incluye avisos de vacuna (vencidas primero) con enlace a la ficha", () => {
    const avisos: AvisoVacuna[] = [
      { vacuna: "Triple felina", estado: "proxima", diasRestantes: 5 },
      { vacuna: "Rabia", estado: "vencida", diasRestantes: -2 },
      { vacuna: "Leucemia", estado: "proxima", diasRestantes: 1 },
    ];
    const m = mensajesAlAbrir({ mascotaId: "abc", especie: "gato", valores: BIEN, avisos, aleatorio: primero });
    const vacunas = m.filter((x) => x.tipo === "vacuna");
    expect(vacunas.map((x) => x.texto)).toEqual([
      "¡Me toca la vacuna Rabia! Se venció hace 2 días.",
      "¡Me toca la vacuna Leucemia mañana!",
      "¡Me toca la vacuna Triple felina en 5 días!",
    ]);
    expect(vacunas.every((x) => x.enlace === "/mascotas/abc")).toBe(true);
    expect(m.indexOf(vacunas[0])).toBe(1);
  });

  it("no modifica la lista de avisos recibida", () => {
    const avisos: AvisoVacuna[] = [
      { vacuna: "B", estado: "proxima", diasRestantes: 5 },
      { vacuna: "A", estado: "vencida", diasRestantes: -1 },
    ];
    mensajesAlAbrir({ mascotaId: "x", especie: "perro", valores: BIEN, avisos, aleatorio: primero });
    expect(avisos[0].vacuna).toBe("B");
  });
});

describe("fraseOcasional", () => {
  it("si hay una necesidad baja o regular, la pide", () => {
    const valores: ValoresNecesidades = { ...BIEN, higiene: 15 };
    expect(fraseOcasional("perro", valores, primero)).toBe(fraseNecesidad("perro", "higiene", primero));
  });

  it("si todo está bien, saluda o dice algo feliz", () => {
    expect(fraseOcasional("gato", BIEN, () => 0.1)).toBe("¡Miau!");
    expect(fraseOcasional("gato", BIEN, () => 0.7)).toBe(fraseFeliz("gato", () => 0.7));
  });
});
