import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Icono } from "@/components/marca";
import { alertas } from "@/lib/dominio/estados";
import { hoyISO } from "@/lib/dominio/fechas";
import { listarVacunasUsuario } from "@/servicios/vacunas";

/**
 * Banner de alertas global (HU-15). Cuenta las últimas aplicaciones vencidas
 * y próximas (≤ 15 días) de todas las mascotas y enlaza al calendario.
 * Se renderiza dentro de <Suspense> en el layout. Si falla la carga no
 * rompe la página: simplemente no se muestra.
 */
export async function BannerAlertas() {
  let lista;
  try {
    lista = await listarVacunasUsuario();
  } catch (e) {
    unstable_rethrow(e);
    console.error("[BannerAlertas]", e);
    return null;
  }
  if (lista.length === 0) return null;

  const pendientes = alertas(lista, hoyISO());
  const vencidas = pendientes.filter((a) => a.estado === "vencida").length;
  const proximas = pendientes.length - vencidas;

  if (pendientes.length === 0) {
    return (
      <div className="border-b border-emerald-200 bg-emerald-50">
        <p className="mx-auto flex max-w-5xl items-start gap-2 px-4 py-2 text-sm text-emerald-900">
          <Icono nombre="check" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
          <span>Todo al día: no hay vacunas vencidas ni próximas en los siguientes 15 días.</span>
        </p>
      </div>
    );
  }

  const hayVencidas = vencidas > 0;
  return (
    <div className={`border-b ${hayVencidas ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"}`}>
      <div
        role="status"
        className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-2 text-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <p className={`flex items-start gap-2 ${hayVencidas ? "text-red-900" : "text-amber-900"}`}>
          <Icono
            nombre={hayVencidas ? "alerta" : "reloj"}
            className={`mt-0.5 size-4 shrink-0 ${hayVencidas ? "text-red-600" : "text-amber-600"}`}
          />
          <span>
          {hayVencidas && (
            <strong>
              {vencidas} {vencidas === 1 ? "vacuna vencida" : "vacunas vencidas"}
            </strong>
          )}
          {hayVencidas && proximas > 0 && " y "}
          {proximas > 0 && (
            <strong>
              {proximas} {proximas === 1 ? "próxima" : "próximas"}
            </strong>
          )}
          {proximas > 0 && " (en 15 días o menos)"}.
          </span>
        </p>
        <Link
          href="/calendario"
          className={`inline-flex items-center gap-1 self-start pl-6 font-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 sm:self-auto sm:pl-0 ${
            hayVencidas ? "text-red-800" : "text-amber-800"
          }`}
        >
          Ver alertas en el calendario
          <Icono nombre="flecha-derecha" className="size-4" />
        </Link>
      </div>
    </div>
  );
}
