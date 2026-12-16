import { unstable_rethrow } from "next/navigation";
import { alertas } from "@/lib/dominio/estados";
import { hoyISO } from "@/lib/dominio/fechas";
import { avisosPorMascota, ordenarCandidatas } from "@/lib/companero/seleccion";
import { urlsFotosFirmadas } from "@/servicios/fotos";
import { listarMascotas } from "@/servicios/mascotas";
import { listarVacunasUsuario } from "@/servicios/vacunas";
import { CompaneroFlotante, type MascotaCompanera } from "./CompaneroFlotante";

/**
 * Mascota compañera flotante (estilo tamagotchi) de la zona privada.
 * Componente de servidor: carga las mascotas del usuario, sus fotos (URL
 * firmada) y las alertas de vacunas, y pasa al cliente SOLO datos mínimos
 * (id, nombre, especie, avatar, foto y avisos de vacuna).
 * El layout lo envuelve en <Suspense fallback={null}>. Si falla la carga o
 * el usuario no tiene mascotas, no se muestra nada.
 */
export async function Companero() {
  let mascotas: MascotaCompanera[];
  try {
    const [lista, aplicaciones] = await Promise.all([listarMascotas(), listarVacunasUsuario()]);
    if (lista.length === 0) return null;

    const ordenadas = ordenarCandidatas(lista);
    const fotos = await urlsFotosFirmadas(ordenadas.map((m) => m.foto_path));
    const avisos = avisosPorMascota(alertas(aplicaciones, hoyISO()));

    mascotas = ordenadas.map((m) => ({
      id: m.id,
      nombre: m.nombre,
      especie: m.especie,
      avatar: m.avatar,
      url: m.foto_path ? (fotos[m.foto_path] ?? null) : null,
      avisos: avisos[m.id] ?? [],
    }));
  } catch (e) {
    unstable_rethrow(e);
    console.error("[Companero]", e);
    return null;
  }

  // La primera es la principal (o la registrada primero).
  return <CompaneroFlotante mascotas={mascotas} principalId={mascotas[0].id} />;
}
