"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Icono } from "@/components/marca";
import { AvatarMascota } from "@/components/mascotas/AvatarMascota";
import {
  ESPECIES,
  PESTANAS,
  alternarFavorito,
  destacadoDe,
  elementoPorId,
  elementosDe,
  mascotaDeEspecie,
  parsearFavoritos,
} from "@/lib/cuidado/filtros";
import type { ElementoCuidado, Especie, PestanaCuidado } from "@/lib/cuidado/tipos";
import { guardarValor, useValorGuardado } from "./almacen";
import { ESTILO_DESTACADO, FONDO_TARJETA } from "./colores";
import { IlustracionCuidado } from "./ilustraciones";
import { ModalGuia } from "./ModalGuia";

/** Datos mínimos de una mascota para personalizar la sección (los arma el servidor). */
export type MascotaCuidado = {
  id: string;
  nombre: string;
  especie: Especie;
  avatar: string | null;
  principal: boolean;
  /** URL firmada de la foto, si tiene. */
  url: string | null;
};

const CLAVE_FAVORITOS = "vacupet:cuidado:favoritos";
const NOMBRE: Record<Especie, string> = { perro: "perro", gato: "gato" };

const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

/**
 * Sección "Cuidado": selector de especie, pestañas Aseo/Salud/Rutina, tarjeta destacada
 * y grilla de guías con favoritos. Cada tarjeta abre su guía en un modal.
 */
export function SeccionCuidado({
  mascotas,
  especieInicial,
  hoy,
}: {
  mascotas: MascotaCuidado[];
  especieInicial: Especie;
  hoy: string;
}) {
  const [especie, setEspecie] = useState<Especie>(especieInicial);
  const [pestana, setPestana] = useState<PestanaCuidado>("aseo");
  const [soloFavoritos, setSoloFavoritos] = useState(false);
  const [abierto, setAbierto] = useState<ElementoCuidado | null>(null);
  const refsPestanas = useRef<Partial<Record<PestanaCuidado, HTMLButtonElement | null>>>({});

  const crudoFavoritos = useValorGuardado(CLAVE_FAVORITOS);
  const favoritos = useMemo(() => parsearFavoritos(crudoFavoritos), [crudoFavoritos]);

  const mascota = mascotaDeEspecie(mascotas, especie);
  const destacado = destacadoDe(especie, pestana);
  const guiaDestacada = destacado ? elementoPorId(destacado.guiaId) : undefined;
  const todos = elementosDe(especie, pestana);
  const visibles = soloFavoritos ? todos.filter((e) => favoritos.includes(e.id)) : todos;
  const totalFavoritos = todos.filter((e) => favoritos.includes(e.id)).length;

  function alternar(id: string) {
    guardarValor(CLAVE_FAVORITOS, JSON.stringify(alternarFavorito(favoritos, id)));
  }

  /** Flechas izquierda/derecha, Inicio y Fin mueven entre pestañas (patrón WAI-ARIA). */
  function teclaPestana(e: KeyboardEvent<HTMLButtonElement>, indice: number) {
    const n = PESTANAS.length;
    const destino =
      e.key === "ArrowRight" ? (indice + 1) % n
      : e.key === "ArrowLeft" ? (indice - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : null;
    if (destino === null) return;
    e.preventDefault();
    const id = PESTANAS[destino].id;
    setPestana(id);
    refsPestanas.current[id]?.focus();
  }

  const estilo = destacado ? ESTILO_DESTACADO[destacado.color] : ESTILO_DESTACADO.ciruela;
  const paraQuien = mascota ? mascota.nombre : `tu ${NOMBRE[especie]}`;

  return (
    <div className="-mx-4 -mt-6 min-w-0 bg-amber-50/80 px-4 pt-6 pb-10 sm:mx-0 sm:mt-0 sm:rounded-3xl sm:px-6">
      {/* Encabezado */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Cuidado</h1>
          <p className="mt-1 text-sm text-slate-600">Guías sencillas de aseo y bienestar.</p>
        </div>
        {mascota && (
          <div className="flex min-w-0 shrink items-center gap-2 rounded-full bg-white py-1 pr-3 pl-1 shadow-sm ring-1 ring-amber-100">
            <AvatarMascota url={mascota.url} nombre={mascota.nombre} especie={mascota.especie} avatar={mascota.avatar} tamano="sm" />
            <span className="max-w-24 truncate text-sm font-semibold text-slate-800 sm:max-w-40">{mascota.nombre}</span>
          </div>
        )}
      </div>

      {/* Especie */}
      <div role="group" aria-label="Especie" className="mt-5 grid grid-cols-2 gap-2 sm:inline-grid sm:w-72">
        {ESPECIES.map((e) => {
          const activa = e.id === especie;
          return (
            <button
              key={e.id}
              type="button"
              aria-pressed={activa}
              onClick={() => setEspecie(e.id)}
              className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-semibold transition-colors ${FOCO} ${
                activa
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-amber-200 bg-white text-slate-700 hover:bg-amber-100"
              }`}
            >
              <Icono nombre={e.id} className="size-5" />
              {e.etiqueta}
            </button>
          );
        })}
      </div>

      {/* Pestañas tipo píldora */}
      <div role="tablist" aria-label="Tipo de cuidado" className="mt-4 grid grid-cols-3 gap-1 rounded-full bg-white p-1 shadow-sm ring-1 ring-amber-100 sm:max-w-md">
        {PESTANAS.map((p, i) => {
          const activa = p.id === pestana;
          return (
            <button
              key={p.id}
              ref={(el) => {
                refsPestanas.current[p.id] = el;
              }}
              id={`pestana-${p.id}`}
              type="button"
              role="tab"
              aria-selected={activa}
              aria-controls="panel-cuidado"
              tabIndex={activa ? 0 : -1}
              onClick={() => setPestana(p.id)}
              onKeyDown={(e) => teclaPestana(e, i)}
              className={`rounded-full px-3 py-2 text-sm font-semibold transition-colors ${FOCO} ${
                activa ? "bg-purple-800 text-white shadow" : "text-slate-600 hover:bg-amber-50"
              }`}
            >
              {p.etiqueta}
            </button>
          );
        })}
      </div>

      <div id="panel-cuidado" role="tabpanel" aria-labelledby={`pestana-${pestana}`} className="mt-5 space-y-5">
        {/* Tarjeta destacada */}
        {destacado && guiaDestacada && (
          <section
            aria-labelledby="titulo-destacado"
            className={`relative flex items-center gap-3 overflow-hidden rounded-[2rem] ${estilo.fondo} p-5 text-white shadow-md sm:p-7`}
          >
            <span aria-hidden className={`absolute -right-10 -bottom-12 size-48 rounded-full ${estilo.aro} sm:size-64`} />
            <div className="relative min-w-0 flex-1 space-y-2">
              <h2 id="titulo-destacado" className="text-2xl leading-tight font-bold sm:text-3xl">
                {destacado.titulo}
              </h2>
              <p className="text-sm text-white/85">Especial para {paraQuien}</p>
              <button
                type="button"
                onClick={() => setAbierto(guiaDestacada)}
                className={`mt-2 inline-flex items-center rounded-full bg-white px-6 py-2 text-sm font-bold ${estilo.boton} shadow-sm hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
              >
                Ver<span className="sr-only"> {destacado.titulo}</span>
              </button>
            </div>
            <IlustracionCuidado
              ilustracion={destacado.ilustracion}
              className="relative w-32 shrink-0 sm:w-48"
            />
          </section>
        )}

        {/* Filtro de favoritos */}
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">
            {PESTANAS.find((p) => p.id === pestana)?.etiqueta} de tu {NOMBRE[especie]}
          </h2>
          <button
            type="button"
            aria-pressed={soloFavoritos}
            onClick={() => setSoloFavoritos((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold ${FOCO} ${
              soloFavoritos ? "border-rose-300 bg-rose-50 text-rose-700" : "border-amber-200 bg-white text-slate-600"
            }`}
          >
            <Icono nombre="corazon" className="size-4" fill={soloFavoritos ? "currentColor" : "none"} />
            Favoritos ({totalFavoritos})
          </button>
        </div>

        {/* Grilla */}
        {visibles.length === 0 ? (
          <p className="rounded-3xl bg-white px-4 py-6 text-center text-sm text-slate-600 ring-1 ring-amber-100">
            Aún no marcas favoritos en esta pestaña. Toca el corazón de una tarjeta para guardarla.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {visibles.map((e) => {
              const fav = favoritos.includes(e.id);
              return (
                <li key={e.id} className={`relative min-w-0 rounded-3xl ${FONDO_TARJETA[e.color]} shadow-sm`}>
                  <button
                    type="button"
                    onClick={() => setAbierto(e)}
                    className={`flex h-full w-full flex-col items-stretch gap-2 rounded-3xl p-3 pt-10 text-left transition-transform hover:-translate-y-0.5 sm:p-4 sm:pt-10 ${FOCO}`}
                  >
                    <IlustracionCuidado ilustracion={e.ilustracion} className="mx-auto h-20 w-auto max-w-full sm:h-24" />
                    <span className="mt-auto text-sm leading-snug font-bold text-slate-900 sm:text-base">{e.titulo}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={fav}
                    aria-label={fav ? `Quitar "${e.titulo}" de favoritos` : `Agregar "${e.titulo}" a favoritos`}
                    onClick={() => alternar(e.id)}
                    className={`absolute top-2 right-2 flex size-9 items-center justify-center rounded-full bg-white/85 shadow-sm hover:bg-white ${FOCO} ${
                      fav ? "text-rose-500" : "text-slate-500"
                    }`}
                  >
                    <Icono nombre="corazon" className="size-5" fill={fav ? "currentColor" : "none"} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ModalGuia elemento={abierto} especie={especie} hoy={hoy} onCerrar={() => setAbierto(null)} />
    </div>
  );
}
