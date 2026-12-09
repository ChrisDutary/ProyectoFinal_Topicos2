import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

/** <SignIn> lee la URL (dato de la petición): con Cache Components va en <Suspense>. */
export default function PaginaSignIn() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <Suspense fallback={<p className="text-sm text-slate-500">Cargando…</p>}>
        <SignIn />
      </Suspense>
    </main>
  );
}
