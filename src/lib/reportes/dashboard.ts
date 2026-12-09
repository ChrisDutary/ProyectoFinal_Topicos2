/**
 * Datos del dashboard (PURO). Reutiliza `resumenDashboard`, `gastoPorMes` y
 * `proximasEnDias` del dominio.
 */
import { sumarMeses } from "@/lib/dominio/fechas";
import { gastoPorMes, MESES_CORTOS, proximasEnDias, resumenDashboard } from "@/lib/dominio/reportes";
import type { FechaISO, TotalPorClave, VacunaAplicadaDetalle } from "@/types/dominio";
import { cumplimientoPorMascota } from "./informes";
import type { DatoEstado, DatosDashboard, DatosInforme } from "./tipos";

/**
 * Gasto de los últimos `n` meses terminando en el mes de `hoy` (cronológico),
 * con total 0 en los meses sin gasto para que el gráfico no tenga huecos.
 */
export function gastoUltimosMeses(
  aplicaciones: VacunaAplicadaDetalle[],
  hoy: FechaISO,
  n = 12,
): TotalPorClave[] {
  const porMes = new Map(gastoPorMes(aplicaciones).map((t) => [t.clave, t.total]));
  const primerDia = `${hoy.slice(0, 7)}-01`;
  const meses: TotalPorClave[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const clave = sumarMeses(primerDia, -i).slice(0, 7);
    const etiqueta = `${MESES_CORTOS[Number(clave.slice(5, 7)) - 1]} ${clave.slice(0, 4)}`;
    meses.push({ clave, etiqueta, total: porMes.get(clave) ?? 0 });
  }
  return meses;
}

export function construirDashboard(datos: DatosInforme, hoy: FechaISO): DatosDashboard {
  const resumen = resumenDashboard(datos.mascotas.length, datos.aplicaciones, hoy);
  const porEstado: DatoEstado[] = [
    { estado: "al_dia", etiqueta: "Al día", valor: resumen.alDia },
    { estado: "proxima", etiqueta: "Próximas", valor: resumen.proximas },
    { estado: "vencida", etiqueta: "Vencidas", valor: resumen.vencidas },
  ];
  return {
    resumen,
    porEstado,
    gastoUltimos12Meses: gastoUltimosMeses(datos.aplicaciones, hoy, 12),
    cumplimiento: cumplimientoPorMascota(datos, hoy),
    proximas30: proximasEnDias(datos.aplicaciones, hoy, 30),
  };
}
