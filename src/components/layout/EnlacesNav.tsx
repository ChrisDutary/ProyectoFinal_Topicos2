import Link from "next/link";
import { Icono, type NombreIcono } from "@/components/marca";

/** Secciones principales de la app (orden de la navegación). */
export const SECCIONES: readonly { href: string; etiqueta: string; icono: NombreIcono }[] = [
  { href: "/inicio", etiqueta: "Inicio", icono: "inicio" },
  { href: "/mascotas", etiqueta: "Mascotas", icono: "mascotas" },
  { href: "/calendario", etiqueta: "Calendario", icono: "calendario" },
  { href: "/cuidado", etiqueta: "Cuidado", icono: "cuidado" },
  { href: "/reportes", etiqueta: "Reportes", icono: "reportes" },
];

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
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  activa ? "bg-emerald-50 text-emerald-800" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icono nombre={s.icono} className="size-4" />
                {s.etiqueta}
              </Link>
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <ul className="grid grid-cols-5">
      {SECCIONES.map((s) => {
        const activa = esSeccionActiva(pathname, s.href);
        return (
          <li key={s.href}>
            <Link
              href={s.href}
              aria-current={activa ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-600 ${
                activa ? "text-emerald-700" : "text-slate-600"
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full ${activa ? "bg-emerald-50" : ""}`}
              >
                <Icono nombre={s.icono} className="size-5" />
              </span>
              <span className="max-w-full truncate px-1">{s.etiqueta}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
