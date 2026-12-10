/**
 * Presentación de cada informe (server component). Los datos vienen ya
 * construidos por `src/lib/reportes/informes.ts`.
 */
import Link from "next/link";
import { EstadoBadge, EstadoVacio, formatoFecha, formatoMoneda, Tarjeta } from "@/components/ui";
import { textoDias, textoEdad, textoMotivo } from "@/lib/reportes/formato";
import { informeVacio } from "@/lib/reportes/informes";
import type {
  Informe,
  InformeCumplimiento,
  InformeFaltantes,
  InformeGastos,
  InformeHistorial,
  InformeProximas,
  InformeVencidas,
  InformeVeterinarias,
} from "@/lib/reportes/tipos";
import type { TotalPorClave } from "@/types/dominio";
import { GraficoBarras } from "./graficos";
import { Celda, Tabla } from "./tabla";

const enlaceMascota =
  "font-medium text-slate-900 underline-offset-2 hover:text-emerald-700 hover:underline";

function EnlaceMascota({ id, nombre }: { id: string; nombre: string }) {
  return (
    <Link href={`/mascotas/${id}`} className={enlaceMascota}>
      {nombre}
    </Link>
  );
}

const texto = (v: string | null) => (v && v.trim() ? v : "—");

export function VistaInforme({ informe }: { informe: Informe }) {
  if (informeVacio(informe)) {
    return (
      <EstadoVacio
        titulo="Sin resultados"
        descripcion="No hay registros que cumplan los filtros seleccionados. Prueba con otros filtros o límpialos."
      />
    );
  }
  switch (informe.tipo) {
    case "historial":
      return <VistaHistorial informe={informe} />;
    case "faltantes":
      return <VistaFaltantes informe={informe} />;
    case "proximas":
      return <VistaProximas informe={informe} />;
    case "vencidas":
      return <VistaVencidas informe={informe} />;
    case "cumplimiento":
      return <VistaCumplimiento informe={informe} />;
    case "gastos":
      return <VistaGastos informe={informe} />;
    case "veterinarias":
      return <VistaVeterinarias informe={informe} />;
  }
}

function VistaHistorial({ informe }: { informe: InformeHistorial }) {
  return (
    <div className="space-y-4">
      {informe.grupos.map((g) => (
        <Tarjeta key={g.mascota.id}>
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">
              <EnlaceMascota id={g.mascota.id} nombre={g.mascota.nombre} />
            </h2>
            <span className="text-xs text-slate-500">{g.filas.length} aplicación(es)</span>
          </div>
          <Tabla
            titulo={`Historial de ${g.mascota.nombre}`}
            columnas={[
              { texto: "Fecha" },
              { texto: "Vacuna" },
              { texto: "Veterinario" },
              { texto: "Lote" },
              { texto: "Costo", alinear: "der" },
              { texto: "Próxima dosis" },
              { texto: "Estado" },
            ]}
          >
            {g.filas.map((f) => (
              <tr key={f.id}>
                <Celda className="tabular-nums">{formatoFecha(f.fecha_aplicacion)}</Celda>
                <Celda>{f.vacuna_nombre}</Celda>
                <Celda>{texto(f.veterinario)}</Celda>
                <Celda>{texto(f.lote)}</Celda>
                <Celda alinear="der">{f.costo == null ? "—" : formatoMoneda(f.costo)}</Celda>
                <Celda className="tabular-nums">{formatoFecha(f.proxima_fecha)}</Celda>
                <Celda>
                  {f.estado ? (
                    <EstadoBadge estado={f.estado} />
                  ) : (
                    <span className="text-xs text-slate-500" title="Ya se aplicó una dosis posterior">
                      Reemplazada
                    </span>
                  )}
                </Celda>
              </tr>
            ))}
          </Tabla>
        </Tarjeta>
      ))}
    </div>
  );
}

function VistaFaltantes({ informe }: { informe: InformeFaltantes }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        {informe.totalFaltantes === 0
          ? "Ninguna mascota tiene vacunas obligatorias faltantes."
          : `${informe.totalFaltantes} vacuna(s) obligatoria(s) faltante(s) en total.`}
      </p>
      {informe.mascotas.map((m) => (
        <Tarjeta key={m.mascota.id}>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">
              <EnlaceMascota id={m.mascota.id} nombre={m.mascota.nombre} />
            </h2>
            <span className="text-xs text-slate-500">
              {textoEdad(m.edadSemanas)} · cumplimiento {m.porcentajeCumplimiento} %
            </span>
          </div>
          {m.faltantes.length === 0 && m.pendientesPorEdad.length === 0 ? (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              Esquema obligatorio completo.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {m.faltantes.map((i) => (
                <li key={i.vacuna.id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>
                    <span className="font-medium text-slate-900">{i.vacuna.nombre}</span>
                    <span className="block text-xs text-slate-500">{i.vacuna.enfermedad_que_previene}</span>
                  </span>
                  <span className="self-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-800 ring-1 ring-inset ring-red-200">
                    {textoMotivo(i)}
                  </span>
                </li>
              ))}
              {m.pendientesPorEdad.map((i) => (
                <li key={i.vacuna.id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>
                    <span className="font-medium text-slate-900">{i.vacuna.nombre}</span>
                    <span className="block text-xs text-slate-500">{i.vacuna.enfermedad_que_previene}</span>
                  </span>
                  <span className="self-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    Pendiente por edad (desde {i.vacuna.edad_minima_semanas} semanas)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      ))}
    </div>
  );
}

function VistaProximas({ informe }: { informe: InformeProximas }) {
  return (
    <Tarjeta>
      <Tabla
        titulo={`Próximas dosis en ${informe.dias} días`}
        columnas={[{ texto: "Fecha" }, { texto: "Mascota" }, { texto: "Vacuna" }, { texto: "Faltan" }, { texto: "Estado" }]}
      >
        {informe.filas.map((f) => (
          <tr key={f.id}>
            <Celda className="tabular-nums">{formatoFecha(f.proxima_fecha)}</Celda>
            <Celda>
              <EnlaceMascota id={f.mascota_id} nombre={f.mascota_nombre} />
            </Celda>
            <Celda>{f.vacuna_nombre}</Celda>
            <Celda>{textoDias(f.diasRestantes)}</Celda>
            <Celda>
              <EstadoBadge estado={f.estado} />
            </Celda>
          </tr>
        ))}
      </Tabla>
    </Tarjeta>
  );
}

function VistaVencidas({ informe }: { informe: InformeVencidas }) {
  return (
    <Tarjeta>
      <Tabla
        titulo="Vacunas vencidas"
        columnas={[
          { texto: "Debía aplicarse" },
          { texto: "Mascota" },
          { texto: "Vacuna" },
          { texto: "Días de atraso", alinear: "der" },
          { texto: "Última dosis" },
        ]}
      >
        {informe.filas.map((f) => (
          <tr key={f.id}>
            <Celda className="tabular-nums">{formatoFecha(f.proxima_fecha)}</Celda>
            <Celda>
              <EnlaceMascota id={f.mascota_id} nombre={f.mascota_nombre} />
            </Celda>
            <Celda>{f.vacuna_nombre}</Celda>
            <Celda alinear="der" className="font-semibold text-red-700">
              {f.diasAtraso}
            </Celda>
            <Celda className="tabular-nums">{formatoFecha(f.fecha_aplicacion)}</Celda>
          </tr>
        ))}
      </Tabla>
    </Tarjeta>
  );
}

function VistaCumplimiento({ informe }: { informe: InformeCumplimiento }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Tarjeta>
        <GraficoBarras
          titulo="Cumplimiento por mascota"
          descripcion={informe.promedio == null ? undefined : `Promedio: ${informe.promedio} %`}
          datos={informe.mascotas.map((m) => ({ etiqueta: m.mascota.nombre, valor: m.porcentaje }))}
          formato="porcentaje"
          horizontal
          maximo={100}
          nombreSerie="Cumplimiento"
        />
      </Tarjeta>
      <Tarjeta>
        <Tabla
          titulo="Cumplimiento del esquema obligatorio"
          columnas={[
            { texto: "Mascota" },
            { texto: "Al día", alinear: "der" },
            { texto: "Aplicables", alinear: "der" },
            { texto: "Faltantes", alinear: "der" },
            { texto: "%", alinear: "der" },
          ]}
        >
          {informe.mascotas.map((m) => (
            <tr key={m.mascota.id}>
              <Celda>
                <EnlaceMascota id={m.mascota.id} nombre={m.mascota.nombre} />
              </Celda>
              <Celda alinear="der">{m.cumplidas}</Celda>
              <Celda alinear="der">{m.aplicables}</Celda>
              <Celda alinear="der">{m.faltantes}</Celda>
              <Celda alinear="der" className="font-semibold">
                {m.porcentaje} %
              </Celda>
            </tr>
          ))}
        </Tabla>
      </Tarjeta>
    </div>
  );
}

function TablaTotales({ titulo, columna, filas }: { titulo: string; columna: string; filas: TotalPorClave[] }) {
  return (
    <Tabla compacta titulo={titulo} columnas={[{ texto: columna }, { texto: "Total", alinear: "der" }]}>
      {filas.map((t) => (
        <tr key={t.clave}>
          <Celda>{t.etiqueta}</Celda>
          <Celda alinear="der">{formatoMoneda(t.total)}</Celda>
        </tr>
      ))}
    </Tabla>
  );
}

function VistaGastos({ informe }: { informe: InformeGastos }) {
  const barras = (lista: TotalPorClave[]) => lista.map((t) => ({ etiqueta: t.etiqueta, valor: t.total }));
  return (
    <div className="space-y-4">
      <Tarjeta className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-slate-600">Total gastado</p>
        <p className="text-2xl font-bold tabular-nums text-slate-900">{formatoMoneda(informe.total)}</p>
        {informe.sinCosto > 0 && (
          <p className="w-full text-xs text-slate-500">
            {informe.sinCosto} aplicación(es) sin costo registrado no se suman.
          </p>
        )}
      </Tarjeta>
      <div className="grid gap-4 lg:grid-cols-2">
        <Tarjeta>
          <GraficoBarras titulo="Gasto por mes" datos={barras(informe.porMes)} formato="moneda" nombreSerie="Gasto" />
        </Tarjeta>
        <Tarjeta>
          <GraficoBarras
            titulo="Gasto por mascota"
            datos={barras(informe.porMascota)}
            formato="moneda"
            horizontal
            nombreSerie="Gasto"
          />
        </Tarjeta>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Tarjeta>
          <h3 className="mb-2 text-sm font-semibold">Por mascota</h3>
          <TablaTotales titulo="Gasto por mascota" columna="Mascota" filas={informe.porMascota} />
        </Tarjeta>
        <Tarjeta>
          <h3 className="mb-2 text-sm font-semibold">Por mes</h3>
          <TablaTotales titulo="Gasto por mes" columna="Mes" filas={informe.porMes} />
        </Tarjeta>
        <Tarjeta>
          <h3 className="mb-2 text-sm font-semibold">Por año</h3>
          <TablaTotales titulo="Gasto por año" columna="Año" filas={informe.porAnio} />
        </Tarjeta>
      </div>
    </div>
  );
}

function VistaVeterinarias({ informe }: { informe: InformeVeterinarias }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Tarjeta>
        <GraficoBarras
          titulo="Vacunas por veterinaria"
          descripcion={`${informe.total} aplicación(es)`}
          datos={informe.filas.map((f) => ({ etiqueta: f.etiqueta, valor: f.total }))}
          horizontal
          nombreSerie="Vacunas"
        />
      </Tarjeta>
      <Tarjeta>
        <Tabla
          titulo="Vacunas por veterinaria"
          columnas={[{ texto: "Veterinaria / clínica" }, { texto: "Vacunas", alinear: "der" }, { texto: "Mascotas" }]}
        >
          {informe.filas.map((f) => (
            <tr key={f.clave}>
              <Celda>{f.etiqueta}</Celda>
              <Celda alinear="der">{f.total}</Celda>
              <Celda>{f.mascotas.join(", ")}</Celda>
            </tr>
          ))}
        </Tabla>
      </Tarjeta>
    </div>
  );
}
