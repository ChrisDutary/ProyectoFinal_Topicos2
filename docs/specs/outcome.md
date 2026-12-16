# Outcome

> Detalle completo: [PROBLEMA_Y_OUTCOME.md](../PROBLEMA_Y_OUTCOME.md) (documento de la Etapa 2).

## Problema
Los dueños de perros y gatos **olvidan cuándo toca la próxima vacuna**. El historial vive en un carnet de papel que se
pierde, en la memoria del dueño o repartido entre varias mascotas. El resultado son vacunas atrasadas, gastos que se
podían evitar y problemas al viajar o al pedir un certificado.

## Usuario objetivo
Dueños de una o varias mascotas que quieren el historial de salud **organizado y en un solo lugar**.

## Outcome (resultado para el usuario)
El dueño sabe en todo momento **qué vacuna toca, cuándo y qué está vencido**, sin calcular fechas ni guardar papeles, y
puede presentar el carnet en PDF en la veterinaria o al viajar. Además aprende a cuidar a su mascota (guías de aseo) y
tiene una mascota compañera que le recuerda sus necesidades.

## Indicadores de éxito

| Código | Indicador | Cómo se cumple |
|---|---|---|
| IE-1 | Registrar una vacuna en **menos de 1 minuto** | Formulario corto: vacuna + fecha; lo demás es opcional. |
| IE-2 | **100 %** de las próximas fechas calculadas sin intervención | `proxima_fecha` la calcula siempre el servidor (`src/lib/dominio/fechas.ts`). |
| IE-3 | Alertas con **15 días** de anticipación | `DIAS_ALERTA = 15` en `estados.ts`; franja de alertas e Inicio. |
| IE-4 | Informe en PDF en **menos de 3 clics** | Reportes → *Descargar PDF*; ficha → *Carnet PDF*. |

## Producción
https://vacupet.vercel.app
