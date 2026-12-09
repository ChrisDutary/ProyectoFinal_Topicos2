import { currentUser } from "@clerk/nextjs/server";

/** Placeholder de Fase 0. El agente A4 construye el dashboard real. */
export default async function Dashboard() {
  const usuario = await currentUser();
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold">Hola, {usuario?.firstName ?? "dueño"} 👋</h1>
      <p className="opacity-80">Tu panel de vacunas estará aquí muy pronto.</p>
    </section>
  );
}
