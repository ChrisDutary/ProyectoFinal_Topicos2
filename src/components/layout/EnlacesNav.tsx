import Link from "next/link";

/** Secciones principales de la app (orden de la navegación). */
export const SECCIONES = [
  { href: "/dashboard", etiqueta: "Panel", icono: "📊" },
  { href: "/mascotas", etiqueta: "Mascotas", icono: "🐾" },
  { href: "/calendario", etiqueta: "Calendario", icono: "📅" },
  { href: "/reportes", etiqueta: "Reportes", icono: "📈" },
] as const;

/** true si la ruta actual pertenece a la sección. */
export function esSeccionActiva(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Enlaces de navegación (presentacional). `pathname` null = sin resaltar
 * (se usa como fallback mientras se resuelve la URL).
 * - escritorio: barra horizontal en el encabezado (oculta en móvil).
 * - movil: barra inferior fija (oculta desde `sm`).
 */
export function EnlacesNav({
  variante,
  pathname,
}: {
  variante: "escritorio" | "movil";
  pathname: string | null;
}) {
  if (variante === "escritorio") {
    return (
      <ul className="hidden items-center gap-1 sm:flex">
        {SECCIONES.map((s) => {
          const activa = esSeccionActiva(pathname, s.href);
          return (
            <li key={s.href}>
              <Link
                href={s.href}
                aria-current={activa ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  activa ? "bg-emerald-50 text-emerald-800" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {s.etiqueta}
              </Link>
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <ul className="grid grid-cols-4">
      {SECCIONES.map((s) => {
        const activa = esSeccionActiva(pathname, s.href);
        return (
          <li key={s.href}>
            <Link
              href={s.href}
              aria-current={activa ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-600 ${
                activa ? "text-emerald-700" : "text-slate-600"
              }`}
            >
              <span className="text-lg leading-none" aria-hidden>
                {s.icono}
              </span>
              {s.etiqueta}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
