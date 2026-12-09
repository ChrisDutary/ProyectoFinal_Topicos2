import "server-only";
import { requireUserId } from "@/lib/auth";
import type { CatalogoVacuna, Mascota, VacunaAplicadaDetalle } from "@/types/dominio";
import { listarCatalogo } from "./catalogo";
import { listarMascotas } from "./mascotas";
import { listarVacunasUsuario } from "./vacunas";

export type DatosReportes = {
  mascotas: Mascota[];
  /** Todas las aplicaciones del usuario, más recientes primero. */
  aplicaciones: VacunaAplicadaDetalle[];
  /** Catálogo completo (ambas especies). */
  catalogo: CatalogoVacuna[];
};

/**
 * Datos crudos del usuario para dashboard, calendario y reportes.
 * Los cálculos (filtros, estados, totales) los hacen las funciones puras
 * de `src/lib/dominio/reportes.ts` y `estados.ts`.
 */
export async function cargarDatosReportes(): Promise<DatosReportes> {
  await requireUserId();
  const [mascotas, aplicaciones, catalogo] = await Promise.all([
    listarMascotas(),
    listarVacunasUsuario(),
    listarCatalogo(),
  ]);
  return { mascotas, aplicaciones, catalogo };
}
