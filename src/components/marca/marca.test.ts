/**
 * Pruebas de la identidad visual: cada avatar y cada ícono tiene su propio dibujo
 * (ninguno quedó en el marcador de posición) y respeta el estilo lineal (sin colores fijos).
 *
 * Con `MUESTRA_MARCA=1 npx vitest run src/components/marca` además se regenera la hoja de
 * revisión visual `docs/img/marca/muestra.html`.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AVATARES } from "@/lib/marca/avatares";
import { AvatarIlustrado, Icono, Logo, NOMBRES_ICONO } from "./index";

const ELEMENTOS_DIBUJO = /<(path|circle|ellipse|rect|line|polyline|polygon)\b[^>]*>/g;

/** Elementos de dibujo del SVG, descartando los del antiguo marcador (círculo genérico). */
function elementosDeDibujo(svg: string): string[] {
  const marcadores = [
    /^<circle cx="12" cy="12" r="8"/,
    /^<circle cx="32" cy="34" r="18"/,
    /^<circle cx="25" cy="32" r="1.5"/,
    /^<circle cx="39" cy="32" r="1.5"/,
  ];
  return (svg.match(ELEMENTOS_DIBUJO) ?? []).filter((e) => !marcadores.some((m) => m.test(e)));
}

/** Valores de `fill` y `stroke` usados en el SVG. */
function colores(svg: string): string[] {
  return [...svg.matchAll(/\b(fill|stroke)="([^"]*)"/g)].map((m) => m[2]);
}

/** Colores de relleno (distintos de none) usados en el SVG. */
function rellenos(svg: string): Set<string> {
  return new Set([...svg.matchAll(/\bfill="([^"]*)"/g)].map((m) => m[1].toLowerCase()).filter((c) => c !== "none"));
}

const avatar = (id: (typeof AVATARES)[number]["id"]) =>
  renderToStaticMarkup(createElement(AvatarIlustrado, { avatarId: id }));
const icono = (nombre: (typeof NOMBRES_ICONO)[number]) =>
  renderToStaticMarkup(createElement(Icono, { nombre }));

describe("AvatarIlustrado", () => {
  it.each(AVATARES.map((a) => a.id))("%s tiene dibujo propio a color (≥ 3 rellenos)", (id) => {
    const svg = avatar(id);
    expect(svg).toMatch(/^<svg[^>]*viewBox="0 0 64 64"/);
    expect(svg).not.toContain("currentColor");
    expect(new Set(elementosDeDibujo(svg)).size).toBeGreaterThanOrEqual(2);
    expect(rellenos(svg).size).toBeGreaterThanOrEqual(3);
    for (const c of colores(svg)) expect(c).toMatch(/^(none|#[0-9a-f]{6})$/i);
  });

  it("cada raza tiene una paleta propia", () => {
    const paletas = AVATARES.map((a) => [...rellenos(avatar(a.id))].sort().join(","));
    expect(new Set(paletas).size).toBe(AVATARES.length);
  });

  it("es accesible: role img y aria-label con el nombre de la raza", () => {
    const svg = avatar("perro-dalmata");
    expect(svg).toContain('role="img"');
    expect(svg).toContain('aria-label="Dálmata"');
    expect(renderToStaticMarkup(createElement(AvatarIlustrado, { avatarId: "gato-negro", titulo: "Luna" }))).toContain(
      'aria-label="Luna"',
    );
  });

  it("cada raza tiene un dibujo distinto", () => {
    const dibujos = AVATARES.map((a) => avatar(a.id).replace(/data-avatar="[^"]*"|aria-label="[^"]*"/g, ""));
    expect(new Set(dibujos).size).toBe(AVATARES.length);
  });
});

describe("Icono", () => {
  it.each([...NOMBRES_ICONO])("%s tiene dibujo propio y estilo lineal", (nombre) => {
    const svg = icono(nombre);
    expect(svg).toMatch(/^<svg[^>]*viewBox="0 0 24 24"/);
    expect(new Set(elementosDeDibujo(svg)).size).toBeGreaterThanOrEqual(2);
    for (const c of colores(svg)) expect(["none", "currentColor"]).toContain(c);
  });

  it("es decorativo por defecto y accesible con título", () => {
    expect(icono("mas")).toContain('aria-hidden="true"');
    const conTitulo = renderToStaticMarkup(createElement(Icono, { nombre: "alerta", titulo: "Vencida" }));
    expect(conTitulo).toContain('role="img"');
    expect(conTitulo).toContain("<title>Vencida</title>");
  });

  it("cada ícono tiene un dibujo distinto", () => {
    const dibujos = NOMBRES_ICONO.map((n) => icono(n).replace(/data-icono="[^"]*"/, ""));
    expect(new Set(dibujos).size).toBe(NOMBRES_ICONO.length);
  });
});

describe("Logo", () => {
  it("dibuja escudo + huella y muestra el texto opcional", () => {
    const html = renderToStaticMarkup(createElement(Logo, {}));
    expect(elementosDeDibujo(html).length).toBeGreaterThanOrEqual(5);
    expect(html).toContain("VacuPet");
    for (const c of colores(html)) expect(["none", "currentColor"]).toContain(c);
    expect(renderToStaticMarkup(createElement(Logo, { conTexto: false }))).not.toContain("tracking-tight");
  });
});

// ---------------------------------------------------------------- hoja de muestra
describe.runIf(process.env.MUESTRA_MARCA)("hoja de muestra", () => {
  it("escribe docs/img/marca/muestra.html", () => {
    const tarjeta = (svg: string, nombre: string, clase: string) =>
      `<figure class="${clase}">${svg}<figcaption>${nombre}</figcaption></figure>`;
    const avatares = AVATARES.map((a) =>
      tarjeta(`<div class="circulo">${avatar(a.id)}</div>`, `${a.nombre}<small>${a.id}</small>`, "avatar"),
    ).join("");
    const grandes = AVATARES.map((a) => `<div class="circulo grande">${avatar(a.id)}</div>`).join("");
    const chicos = AVATARES.map((a) => `<div class="circulo mini">${avatar(a.id)}</div>`).join("");
    const iconos = NOMBRES_ICONO.map((n) => tarjeta(icono(n), n, "icono")).join("");
    const iconos16 = NOMBRES_ICONO.map((n) => `<span class="i16">${icono(n)}</span>`).join("");
    const logo = renderToStaticMarkup(createElement(Logo, {}));
    const logoSolo = renderToStaticMarkup(createElement(Logo, { conTexto: false }));
    const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Marca VacuPet</title>
<style>
body{font-family:system-ui,sans-serif;margin:24px;background:#f8fafc;color:#0f172a;width:1100px}
h2{margin:28px 0 12px;font-size:18px}
.grid{display:flex;flex-wrap:wrap;gap:14px}
figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px}
figcaption{font-size:13px;text-align:center}small{display:block;color:#64748b;font-size:11px}
.avatar{width:110px}.circulo{width:96px;height:96px;border-radius:50%;background:#ecfdf5;color:#059669;display:grid;place-items:center}.neutro .circulo{background:#f5f5f4}
.circulo svg{width:80%;height:80%}.mini{width:40px;height:40px}
.icono{width:84px;color:#059669}.icono svg{width:32px;height:32px}
.i16{color:#059669}.i16 svg{width:16px;height:16px;margin:4px}
.logo{display:flex;gap:24px;align-items:center;font-size:22px}
.size-7{width:28px;height:28px}.text-emerald-600{color:#059669}.inline-flex{display:inline-flex;align-items:center;gap:8px}.font-bold{font-weight:700}
.grande{width:170px;height:170px}
.f16 svg{width:16px!important;height:16px!important}.f32 svg{width:32px!important;height:32px!important}.f64 svg{width:64px!important;height:64px!important}
</style></head><body>
<h1>VacuPet · identidad visual (íconos lineales · avatares a color)</h1>
<h2>Logo</h2><div class="logo"><span>${logo}</span><span class="f16">${logoSolo}</span><span class="f32">${logoSolo}</span><span class="f64">${logoSolo}</span></div>
<h2>Avatares (96 px)</h2><div class="grid">${avatares}</div>
<h2>Detalle (170 px)</h2><div class="grid">${grandes}</div>
<h2>Sobre fondo neutro (stone-100, 40 px)</h2><div class="grid neutro">${chicos}</div>
<h2>Avatares pequeños (40 px)</h2><div class="grid">${chicos}</div>
<h2>Íconos (32 px)</h2><div class="grid">${iconos}</div>
<h2>Íconos a 16 px</h2><div>${iconos16}</div>
</body></html>`;
    mkdirSync("docs/img/marca", { recursive: true });
    writeFileSync("docs/img/marca/muestra.html", html, "utf8");
    expect(html).toContain("<svg");
  });
});
