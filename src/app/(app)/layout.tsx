import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

/**
 * Layout de la zona protegida (proxy.ts exige sesión).
 * BASE del orquestador: el agente A3 lo completa (navegación responsive + alertas).
 */
export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="flex items-center justify-between border-b px-4 py-3">
        <Link href="/dashboard" className="font-bold">
          🐾 VacuPet
        </Link>
        <UserButton />
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
