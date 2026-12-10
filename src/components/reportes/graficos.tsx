"use client";

/**
 * Gráficos Recharts (componentes cliente). Reciben datos YA calculados en el
 * servidor (src/lib/reportes); nunca importan servicios.
 * Los formatos se pasan como texto ("moneda" | ...) porque las funciones no
 * se pueden enviar de un Server Component a un Client Component.
 */
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COLOR_ESTADO, formatoMoneda } from "@/components/ui";
import type { DatoEstado } from "@/lib/reportes/tipos";

export type FormatoValor = "moneda" | "numero" | "porcentaje";
export type DatoBarra = { etiqueta: string; valor: number };

const EMERALD = "#059669"; // emerald-600
const SLATE_EJE = "#475569"; // slate-600
const SLATE_GRILLA = "#e2e8f0"; // slate-200

function formatear(valor: number, formato: FormatoValor): string {
  if (formato === "moneda") return formatoMoneda(valor);
  if (formato === "porcentaje") return `${valor} %`;
  return String(valor);
}

/** Eje compacto: "B/. 120" sin decimales para no saturar. */
function formatearEje(valor: number, formato: FormatoValor): string {
  if (formato === "moneda") return `B/. ${Math.round(valor)}`;
  if (formato === "porcentaje") return `${valor} %`;
  return String(valor);
}

function Marco({
  titulo,
  descripcion,
  children,
}: {
  titulo: string;
  descripcion?: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="min-w-0">
      <figcaption className="mb-3">
        <span className="block text-sm font-semibold text-slate-900">{titulo}</span>
        {descripcion && <span className="block text-xs text-slate-500">{descripcion}</span>}
      </figcaption>
      {children}
    </figure>
  );
}

/**
 * Barras verticales (meses) u horizontales (nombres largos: mascotas, clínicas).
 * Incluye una descripción accesible con los valores para lectores de pantalla.
 */
export function GraficoBarras({
  titulo,
  descripcion,
  datos,
  formato = "numero",
  horizontal = false,
  nombreSerie = "Total",
  maximo,
  alto: altoFijo,
}: {
  titulo: string;
  descripcion?: string;
  datos: DatoBarra[];
  formato?: FormatoValor;
  horizontal?: boolean;
  nombreSerie?: string;
  /** Tope fijo del eje de valores (p. ej. 100 para porcentajes). */
  maximo?: number;
  /** Alto en px (vertical). Por defecto 260. */
  alto?: number;
}) {
  const alto = horizontal ? Math.max(160, datos.length * 40 + 48) : (altoFijo ?? 260);
  const resumen = datos.map((d) => `${d.etiqueta}: ${formatear(d.valor, formato)}`).join("; ");
  const dominio: [number, number | "auto"] = [0, maximo ?? "auto"];

  return (
    <Marco titulo={titulo} descripcion={descripcion}>
      <div role="img" aria-label={`${titulo}. ${resumen}`} style={{ height: alto }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={datos}
            layout={horizontal ? "vertical" : "horizontal"}
            margin={{ top: 4, right: 16, bottom: 4, left: horizontal ? 8 : 0 }}
          >
            <CartesianGrid stroke={SLATE_GRILLA} vertical={horizontal} horizontal={!horizontal} />
            {horizontal ? (
              <>
                <XAxis
                  type="number"
                  domain={dominio}
                  tickFormatter={(v: number) => formatearEje(v, formato)}
                  tick={{ fill: SLATE_EJE, fontSize: 12 }}
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="etiqueta"
                  width={110}
                  tick={{ fill: SLATE_EJE, fontSize: 12 }}
                />
              </>
            ) : (
              <>
                <XAxis
                  dataKey="etiqueta"
                  tick={{ fill: SLATE_EJE, fontSize: 11 }}
                  interval="preserveStartEnd"
                  minTickGap={8}
                />
                <YAxis
                  domain={dominio}
                  tickFormatter={(v: number) => formatearEje(v, formato)}
                  tick={{ fill: SLATE_EJE, fontSize: 12 }}
                  width={formato === "moneda" ? 64 : 40}
                  allowDecimals={false}
                />
              </>
            )}
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              formatter={(v) => [formatear(Number(v), formato), nombreSerie]}
              contentStyle={{ borderRadius: 8, borderColor: SLATE_GRILLA, fontSize: 13 }}
            />
            <Bar
              dataKey="valor"
              name={nombreSerie}
              fill={EMERALD}
              radius={horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
              maxBarSize={horizontal ? 24 : 40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Marco>
  );
}

/** Dona con la cantidad de vacunas (última dosis) por estado. */
export function GraficoDonaEstados({
  titulo,
  descripcion,
  datos,
}: {
  titulo: string;
  descripcion?: string;
  datos: DatoEstado[];
}) {
  const total = datos.reduce((s, d) => s + d.valor, 0);
  const resumen = datos.map((d) => `${d.etiqueta}: ${d.valor}`).join("; ");

  return (
    <Marco titulo={titulo} descripcion={descripcion}>
      {total === 0 ? (
        <p className="flex h-[220px] items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-500">
          Aún no hay vacunas registradas.
        </p>
      ) : (
        <div role="img" aria-label={`${titulo}. ${resumen}`} className="relative h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={datos.filter((d) => d.valor > 0)}
                dataKey="valor"
                nameKey="etiqueta"
                innerRadius="58%"
                outerRadius="85%"
                paddingAngle={2}
                stroke="#ffffff"
              >
                {datos
                  .filter((d) => d.valor > 0)
                  .map((d) => (
                    <Cell key={d.estado} fill={COLOR_ESTADO[d.estado]} />
                  ))}
              </Pie>
              <Tooltip
                formatter={(v, nombre) => [`${v} vacuna(s)`, nombre]}
                contentStyle={{ borderRadius: 8, borderColor: SLATE_GRILLA, fontSize: 13 }}
              />
              <Legend verticalAlign="bottom" height={28} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-x-0 top-[calc(50%-14px)] -translate-y-1/2 text-center">
            <span className="block text-2xl font-bold text-slate-900">{total}</span>
            <span className="block text-xs text-slate-500">vacunas</span>
          </div>
        </div>
      )}
    </Marco>
  );
}
