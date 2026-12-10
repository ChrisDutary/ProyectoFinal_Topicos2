import Link from "next/link";
import { Icono, type NombreIcono } from "@/components/marca";
import { AvatarMascota } from "@/components/mascotas/AvatarMascota";
import { clasesBoton, EstadoBadge, formatoFecha, formatoMoneda } from "@/components/ui";
import { cantidad, textoDias } from "@/lib/reportes/formato";
import type { NivelProteccion, ResumenMascota } from "@/lib/reportes/tipos";

/** Colores del medidor por nivel: relleno + pista de un tono más claro de la misma gama. */
const ESTILO_NIVEL: Record<NivelProteccion, { relleno: string; pista: string; icono: string }> = {
  completa: { relleno: "bg-emerald-500", pista: "bg-emerald-100", icono: "text-emerald-600" },
  parcial: { relleno: "bg-amber-500", pista: "bg-amber-100", icono: "text-amber-600" },
  baja: { relleno: "bg-red-500", pista: "bg-red-100", icono: "text-red-600" },
  sin_esquema: { relleno: "bg-slate-400", pista: "bg-slate-100", icono: "text-slate-500" },
};

function Titulo({ icono, children }: { icono: NombreIcono; children: React.ReactNode }) {
  return (
    <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
      <Icono nombre={icono} className="size-4 shrink-0 text-slate-500" />
      {children}
    </h3>
  );
}

function BadgeSinAplicar() {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800 ring-1 ring-inset ring-slate-300">
      Sin aplicar
    </span>
  );
}

/** Una tarjeta por mascota: protección, qué hacer ahora, próximas, gasto e historial. */
export function TarjetaReporteMascota({
  resumen: r,
  fotoUrl,
  etiquetaPeriodo,
}: {
  resumen: ResumenMascota;
  fotoUrl: string | null;
  etiquetaPeriodo: string;
}) {
  const { mascota, proteccion } = r;
  const estilo = ESTILO_NIVEL[proteccion.nivel];
  const idTitulo = `mascota-${mascota.id}`;
  // Sin vacunas esenciales aplicables (p. ej. muy joven): solo la frase, sin un "100 %" engañoso.
  const conEsquema = proteccion.nivel !== "sin_esquema";

  return (
    <article
      aria-labelledby={idTitulo}
      className="min-w-0 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 sm:p-5"
    >
      {/* Cabecera */}
      <header className="flex flex-wrap items-center gap-3">
        <AvatarMascota url={fotoUrl} nombre={mascota.nombre} especie={mascota.especie} avatar={mascota.avatar} />
        <div className="min-w-32 flex-1">
          <h2 id={idTitulo} className="break-words text-lg font-semibold text-slate-900">
            <Link href={`/mascotas/${mascota.id}`} className="hover:text-emerald-700 hover:underline">
              {mascota.nombre}
            </Link>
          </h2>
          <p className="text-sm text-slate-600">
            {r.especie} · {r.edad}
          </p>
        </div>
        <a
          href={`/api/pdf/carnet/${mascota.id}`}
          download
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <Icono nombre="documento" className="size-4" />
          Carnet PDF
        </a>
      </header>

      {/* Protección: medidor simple (relleno + pista de la misma gama) y una frase. */}
      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
            <Icono nombre="escudo" className={`size-4 shrink-0 ${estilo.icono}`} />
            Protección
          </p>
          {conEsquema && <p className="text-lg font-semibold text-slate-900">{proteccion.porcentaje} %</p>}
        </div>
        {conEsquema && (
          <div
            role="meter"
            aria-label={`Protección de ${mascota.nombre}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={proteccion.porcentaje}
            aria-valuetext={`${proteccion.porcentaje} %. ${proteccion.frase}`}
            className={`mt-1.5 h-2.5 w-full overflow-hidden rounded-full ${estilo.pista}`}
          >
            <div className={`h-full rounded-full ${estilo.relleno}`} style={{ width: `${proteccion.porcentaje}%` }} />
          </div>
        )}
        <p className="mt-1.5 text-sm text-slate-700">{proteccion.frase}</p>
        {conEsquema && (
          <p className="text-xs text-slate-500">
            {proteccion.cumplidas} de {cantidad(proteccion.aplicables, "vacuna esencial", "vacunas esenciales")} al día
          </p>
        )}
      </div>

      {/* Qué hacer ahora */}
      <section className="mt-5">
        <Titulo icono="alerta">Qué hacer ahora</Titulo>
        {r.pendientes.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-emerald-800">
            <Icono nombre="check" className="size-4 shrink-0 text-emerald-600" />
            Nada pendiente por ahora.
          </p>
        ) : (
          <ul className="space-y-3">
            {r.pendientes.map((p) => (
              <li key={p.vacunaId} className="rounded-xl bg-slate-50 p-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="font-medium text-slate-900">{p.vacunaNombre}</p>
                  {p.tipo === "vencida" ? <EstadoBadge estado="vencida" /> : <BadgeSinAplicar />}
                </div>
                <p className="mt-1 text-sm text-slate-700">{p.motivo}</p>
                <p className="text-xs text-slate-500">Protege contra: {p.previene}</p>
                <Link
                  href={`/mascotas/${mascota.id}/vacunas/nueva?vacuna=${p.vacunaId}`}
                  className={`${clasesBoton("primario")} mt-2 px-3 py-1.5`}
                >
                  <Icono nombre="mas" className="size-4" />
                  Registrar
                </Link>
              </li>
            ))}
          </ul>
        )}
        {r.porEdad.length > 0 && (
          <p className="mt-2 text-sm text-slate-600">
            Cuando tenga la edad:{" "}
            {r.porEdad.map((e) => `${e.vacunaNombre} (desde ${e.desdeSemanas} semanas)`).join(", ")}.
          </p>
        )}
      </section>

      {/* Próximas */}
      <section className="mt-5">
        <Titulo icono="calendario">Próximas dosis</Titulo>
        {r.proximas.length === 0 ? (
          <p className="text-sm text-slate-600">No hay dosis programadas.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {r.proximas.map((p) => (
              <li key={p.aplicacionId} className="flex items-start justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="break-words text-sm font-medium text-slate-900">{p.vacunaNombre}</p>
                  {p.detalle && <p className="text-xs text-slate-500">{p.detalle}</p>}
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-medium text-slate-900">{textoDias(p.diasRestantes)}</p>
                  <p className="text-xs text-slate-500">{formatoFecha(p.fecha)}</p>
                  {p.estado === "proxima" && (
                    <div className="mt-0.5">
                      <EstadoBadge estado="proxima" />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Gasto */}
      <section className="mt-5">
        <Titulo icono="dinero">Gasto en vacunas</Titulo>
        <p className="text-sm text-slate-700">
          <span className="text-base font-semibold text-slate-900">{formatoMoneda(r.gasto.total)}</span>{" "}
          <span className="text-slate-500">· {etiquetaPeriodo}</span>
        </p>
        {r.gasto.porAnio.length > 1 && (
          <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
            {r.gasto.porAnio.map((t) => (
              <li key={t.clave}>
                {t.etiqueta}: <span className="font-medium text-slate-800">{formatoMoneda(t.total)}</span>
              </li>
            ))}
          </ul>
        )}
        {r.gasto.sinCosto > 0 && (
          <p className="mt-1 text-xs text-slate-500">
            {cantidad(r.gasto.sinCosto, "vacuna")} sin costo registrado.
          </p>
        )}
      </section>

      {/* Historial (colapsable) */}
      <details className="group mt-5 border-t border-slate-100 pt-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded text-sm font-medium text-emerald-700 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 [&::-webkit-details-marker]:hidden">
          <Icono nombre="flecha-derecha" className="size-4 shrink-0 transition group-open:rotate-90" />
          Ver historial ({cantidad(r.historial.length, "vacuna")})
        </summary>
        {r.historial.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">No hay vacunas registradas en este período.</p>
        ) : (
          <ul className="mt-2 divide-y divide-slate-100">
            {r.historial.map((f) => (
              <li key={f.id} className="py-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="min-w-0 break-words font-medium text-slate-900">{f.vacuna_nombre}</p>
                  <p className="shrink-0 text-slate-600">{formatoFecha(f.fecha_aplicacion)}</p>
                </div>
                <p className="break-words text-xs text-slate-500">
                  {f.veterinario?.trim() || "Veterinaria sin especificar"}
                  {f.costo != null && ` · ${formatoMoneda(f.costo)}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </details>
    </article>
  );
}
