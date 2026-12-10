import { Suspense } from "react";
import type { Metadata } from "next";
import { Icono } from "@/components/marca";
import { BotonEnlace, EncabezadoPagina, EstadoVacio } from "@/components/ui";
import { EsqueletoTarjetas } from "@/components/layout/Esqueletos";
import { TarjetaMascota } from "@/components/mascotas/TarjetaMascota";
import { alertas } from "@/lib/dominio/estados";
import { hoyISO } from "@/lib/dominio/fechas";
import { urlsFotosFirmadas } from "@/servicios/fotos";
import { listarMascotas } from "@/servicios/mascotas";
import { listarVacunasUsuario } from "@/servicios/vacunas";

export const metadata: Metadata = { title: "Mis mascotas · VacuPet" };

/** Lista de mascotas (HU-05). */
export default function PaginaMascotas() {
  return (
    <>
      <EncabezadoPagina
        titulo="Mis mascotas"
        descripcion="Toca una mascota para ver su ficha e historial de vacunas."
        acciones={
          <BotonEnlace href="/mascotas/nueva">
            <Icono nombre="mas" className="size-4" />
            Nueva mascota
          </BotonEnlace>
        }
      />
      <Suspense fallback={<EsqueletoTarjetas />}>
        <ListaMascotas />
      </Suspense>
    </>
  );
}

async function ListaMascotas() {
  const [mascotas, aplicaciones] = await Promise.all([listarMascotas(), listarVacunasUsuario()]);

  if (mascotas.length === 0) {
    return (
      <EstadoVacio
        icono="mascotas"
        titulo="Aún no registras mascotas"
        descripcion="Registra a tu perro o gato para llevar el control de sus vacunas."
        accion={
          <BotonEnlace href="/mascotas/nueva">
            <Icono nombre="mas" className="size-4" />
            Registrar mi primera mascota
          </BotonEnlace>
        }
      />
    );
  }

  const fotos = await urlsFotosFirmadas(mascotas.map((m) => m.foto_path));
  const hoy = hoyISO();
  const pendientes = alertas(aplicaciones, hoy);

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {mascotas.map((m) => {
        const propias = pendientes.filter((a) => a.mascota_id === m.id);
        const vencidas = propias.filter((a) => a.estado === "vencida").length;
        return (
          <li key={m.id}>
            <TarjetaMascota
              mascota={m}
              fotoUrl={m.foto_path ? (fotos[m.foto_path] ?? null) : null}
              hoy={hoy}
              vencidas={vencidas}
              proximas={propias.length - vencidas}
            />
          </li>
        );
      })}
    </ul>
  );
}
