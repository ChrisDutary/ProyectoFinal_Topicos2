import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

/**
 * Proxy de Next 16 (antes "middleware"). Clerk protege todo excepto
 * la landing y las páginas de inicio de sesión / registro.
 */
const esRutaPublica = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  // Comprobación de salud (mantenimiento diario; no devuelve datos de usuarios).
  "/api/salud",
]);

export default clerkMiddleware(async (auth, req) => {
  if (!esRutaPublica(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Omite internos de Next y archivos estáticos
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Siempre ejecutar en rutas de API
    "/(api|trpc)(.*)",
  ],
};
