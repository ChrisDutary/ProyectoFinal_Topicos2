import { Suspense } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Logo } from "@/components/marca";
import { BannerAlertas } from "@/components/layout/BannerAlertas";
import { EnlacesNav } from "@/components/layout/EnlacesNav";
import { NavActiva } from "@/components/layout/NavActiva";
import { Companero } from "@/components/companero/Companero";

/**
 * Layout de la zona protegida (proxy.ts exige sesión).
 * - Escritorio: barra superior con las secciones.
 * - Móvil: barra inferior fija con íconos (pulgar a mano).
 * - Banner de alertas (vencidas / próximas) bajo el encabezado.
 * Todo lo que depende de la petición (URL, sesión, datos) va en <Suspense>.
 * Móvil: `overflow-x-clip` es la red de seguridad contra el scroll horizontal
 * (a diferencia de `hidden`, no rompe el encabezado `sticky`) y `break-words`
 * parte nombres largos sin espacios.
 */
export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full w-full flex-1 flex-col overflow-x-clip">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow"
      >
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <nav
          aria-label="Principal"
          className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-2.5"
        >
          <Link
            href="/inicio"
            aria-label="VacuPet, ir al inicio"
            className="shrink-0 rounded text-lg text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Logo />
          </Link>
          <Suspense fallback={<EnlacesNav variante="escritorio" pathname={null} />}>
            <NavActiva variante="escritorio" />
          </Suspense>
          <div className="flex size-8 shrink-0 items-center justify-center">
            <UserButton />
          </div>
        </nav>
      </header>

      <Suspense fallback={null}>
        <BannerAlertas />
      </Suspense>

      <main id="contenido" className="mx-auto w-full min-w-0 max-w-5xl flex-1 px-4 pt-6 pb-24 break-words sm:pb-10">
        {children}
      </main>

      {/* Mascota compañera flotante (estilo tamagotchi). */}
      <Suspense fallback={null}>
        <Companero />
      </Suspense>

      <nav
        aria-label="Principal (móvil)"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        <Suspense fallback={<EnlacesNav variante="movil" pathname={null} />}>
          <NavActiva variante="movil" />
        </Suspense>
      </nav>
    </div>
  );
}
