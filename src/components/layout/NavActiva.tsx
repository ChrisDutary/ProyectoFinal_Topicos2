"use client";

import { usePathname } from "next/navigation";
import { EnlacesNav } from "./EnlacesNav";

/**
 * Navegación que resalta la sección actual. Lee la URL con `usePathname`,
 * por eso el layout la envuelve en <Suspense> (Cache Components).
 */
export function NavActiva({ variante }: { variante: "escritorio" | "movil" }) {
  const pathname = usePathname();
  return <EnlacesNav variante={variante} pathname={pathname} />;
}
