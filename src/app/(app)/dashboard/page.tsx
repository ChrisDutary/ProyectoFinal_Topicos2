import { redirect } from "next/navigation";

/**
 * Ruta antigua. Las variables de Clerk (`*_FALLBACK_REDIRECT_URL`) y enlaces
 * guardados aún apuntan a /dashboard: se redirige a la nueva landing /inicio.
 * Las gráficas viven ahora en /reportes/panel.
 * No lee datos dinámicos, así que no necesita <Suspense> con Cache Components.
 */
export default function PaginaDashboard() {
  redirect("/inicio");
}
