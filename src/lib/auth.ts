import "server-only";
import { auth } from "@clerk/nextjs/server";

/**
 * Devuelve el userId de Clerk de la sesión actual.
 * Lanza un error si no hay sesión: TODO servicio y Server Action debe
 * llamarla primero y usar el valor para filtrar los datos.
 */
export async function requireUserId(): Promise<string> {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("No autenticado");
  }
  return userId;
}
