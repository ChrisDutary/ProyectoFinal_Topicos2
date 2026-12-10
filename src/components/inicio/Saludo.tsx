import { Icono, type NombreIcono } from "@/components/marca";
import type { FraseEstado, TonoEstado } from "@/lib/inicio/resumen";

const ESTILO_TONO: Record<TonoEstado, { clases: string; icono: NombreIcono }> = {
  ok: { clases: "bg-emerald-50 text-emerald-800 ring-emerald-200", icono: "check" },
  aviso: { clases: "bg-amber-50 text-amber-800 ring-amber-200", icono: "reloj" },
  peligro: { clases: "bg-red-50 text-red-800 ring-red-200", icono: "alerta" },
};

/** "Hola, {nombre}" + una sola frase de estado con color. */
export function Saludo({ nombre, frase }: { nombre: string | null; frase: FraseEstado | null }) {
  const estilo = frase ? ESTILO_TONO[frase.tono] : null;
  return (
    <div className="min-w-0 space-y-3">
      <h1 className="text-2xl font-bold break-words text-slate-900">
        Hola{nombre ? `, ${nombre}` : ""}
      </h1>
      {frase && estilo && (
        <p
          className={`inline-flex max-w-full items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium ring-1 ring-inset ${estilo.clases}`}
          role="status"
        >
          <Icono nombre={estilo.icono} className="size-5 shrink-0" />
          <span className="min-w-0">{frase.texto}</span>
        </p>
      )}
    </div>
  );
}
