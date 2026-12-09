import { BotonEnlace, EstadoVacio } from "@/components/ui";

/** Mascota inexistente o de otro usuario (HU-03: se responde igual en ambos casos). */
export default function MascotaNoEncontrada() {
  return (
    <EstadoVacio
      titulo="No encontramos esta mascota"
      descripcion="Puede que se haya eliminado o que el enlace no sea correcto."
      accion={<BotonEnlace href="/mascotas">Volver a mis mascotas</BotonEnlace>}
    />
  );
}
