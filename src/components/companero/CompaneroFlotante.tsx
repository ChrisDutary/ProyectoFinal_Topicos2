"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent as EventoPuntero } from "react";
import { Icono, type NombreIcono } from "@/components/marca";
import { AvatarMascota } from "@/components/mascotas/AvatarMascota";
import {
  etiquetaAccion,
  etiquetaNecesidad,
  fraseOcasional,
  mensajeBienvenida,
  mensajesAlAbrir,
  respuestaAccion,
  type AvisoVacuna,
} from "@/lib/companero/mensajes";
import {
  NECESIDADES,
  aplicarAccion,
  decaer,
  estadoInicial,
  leerEstado,
  nivel,
  serializarEstado,
  type Necesidad,
} from "@/lib/companero/necesidades";
import {
  leerPosicion,
  limitarPosicion,
  orientacion,
  serializarPosicion,
  superaUmbral,
  type Posicion,
} from "@/lib/companero/posicion";
import {
  CLAVE_CONOCIDA,
  CLAVE_POSICION,
  CLAVE_SALUDO,
  CLAVE_SELECCION,
  claveNecesidades,
  resolverCompanera,
} from "@/lib/companero/seleccion";
import type { Especie } from "@/types/dominio";
import { borrar, escribir, leer, useAlmacenLocal, useTamanoVentana } from "./almacen";

/** Datos mínimos de cada mascota que llegan desde el servidor. */
export type MascotaCompanera = {
  id: string;
  nombre: string;
  especie: Especie;
  avatar: string | null;
  /** URL firmada de la foto (temporal) o null. */
  url: string | null;
  avisos: AvisoVacuna[];
};

type MensajeChat = { id: number; autor: "mascota" | "usuario"; texto: string; enlace?: string; aviso?: boolean };

/** Retraso del saludo al cargar y duración de las burbujas. */
const RETRASO_SALUDO_MS = 800;
const DURACION_BURBUJA_MS = 4000;
/** La burbuja de bienvenida dura más para que dé tiempo de leerla. */
const DURACION_BIENVENIDA_MS = 7000;
/** Tamaño del botón flotante (avatar `flotante` = size-13). */
const BOTON = { ancho: 52, alto: 52 } as const;
/** Cada cuánto dice algo con el chat cerrado. */
const INTERVALO_FRASE_MS = 90_000;
/** Refresco de las barras con el chat abierto. */
const INTERVALO_BARRAS_MS = 30_000;
const MAX_MENSAJES = 12;

const ICONO_ACCION: Record<Necesidad, NombreIcono> = {
  comida: "veterinaria",
  actividad: "mascotas",
  higiene: "cuidado",
  carino: "corazon",
};

const COLOR_NIVEL = { bien: "bg-emerald-500", regular: "bg-amber-400", bajo: "bg-red-500" } as const;

/** Hora actual (ms). Solo se usa en manejadores de eventos y efectos. */
function marcaDeTiempo(): number {
  return Date.now();
}

/** Gesto de arrastre en curso. */
type Gesto = { puntero: number; x: number; y: number; inicio: Posicion; movido: boolean; ultima: Posicion | null };

function leerNecesidades(mascotaId: string, ahora: number) {
  return decaer(leerEstado(leer("localStorage", claveNecesidades(mascotaId)), ahora), ahora);
}

/**
 * Botón flotante con la mascota compañera + burbuja de diálogo + panel de
 * chat tipo tamagotchi (necesidades, acciones y avisos de vacunas).
 */
export function CompaneroFlotante({
  mascotas,
  principalId,
}: {
  mascotas: MascotaCompanera[];
  principalId: string;
}) {
  const idGuardado = useAlmacenLocal(CLAVE_SELECCION);
  const actualId = resolverCompanera(
    mascotas.map((m) => m.id),
    idGuardado,
    principalId,
  );
  const mascota = mascotas.find((m) => m.id === actualId) ?? mascotas[0];
  const textoNecesidades = useAlmacenLocal(claveNecesidades(mascota.id));
  const textoPosicion = useAlmacenLocal(CLAVE_POSICION);
  const conocida = useAlmacenLocal(CLAVE_CONOCIDA) !== null;
  const textoVentana = useTamanoVentana();

  const [abierto, setAbierto] = useState(false);
  const [ahora, setAhora] = useState<number | null>(null);
  const [chat, setChat] = useState<MensajeChat[]>([]);
  const [burbuja, setBurbuja] = useState<string | null>(null);
  const [selector, setSelector] = useState(false);
  /** Posición mientras se arrastra (luego se guarda en localStorage). */
  const [arrastre, setArrastre] = useState<Posicion | null>(null);
  const gesto = useRef<Gesto | null>(null);
  const ignorarClick = useRef(false);

  const contenedorRef = useRef<HTMLDivElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const chatRef = useRef<HTMLOListElement>(null);
  const siguienteId = useRef(0);
  const temporizadorBurbuja = useRef<ReturnType<typeof setTimeout> | null>(null);

  const idPanel = useId();
  const idTitulo = useId();

  const estado = useMemo(
    () => (ahora === null ? null : decaer(leerEstado(textoNecesidades, ahora), ahora)),
    [textoNecesidades, ahora],
  );

  function nuevoMensaje(m: Omit<MensajeChat, "id">): MensajeChat {
    siguienteId.current += 1;
    return { ...m, id: siguienteId.current };
  }

  /** Prepara las barras y los mensajes de bienvenida de una mascota. */
  function iniciarChat(m: MascotaCompanera) {
    const t = marcaDeTiempo();
    const clave = claveNecesidades(m.id);
    if (!leer("localStorage", clave)) escribir("localStorage", clave, serializarEstado(estadoInicial(t)));
    const { valores } = leerNecesidades(m.id, t);
    const mensajes = mensajesAlAbrir({
      mascotaId: m.id,
      especie: m.especie,
      valores,
      avisos: m.avisos,
      aleatorio: Math.random,
    });
    setAhora(t);
    setChat(
      mensajes.map((x) =>
        nuevoMensaje({ autor: "mascota", texto: x.texto, enlace: x.enlace, aviso: x.tipo === "vacuna" }),
      ),
    );
  }

  function abrir() {
    escribir("localStorage", CLAVE_CONOCIDA, "1");
    if (temporizadorBurbuja.current) clearTimeout(temporizadorBurbuja.current);
    setBurbuja(null);
    setSelector(false);
    iniciarChat(mascota);
    setAbierto(true);
  }

  function cerrar(devolverFoco = true) {
    setAbierto(false);
    if (devolverFoco) botonRef.current?.focus();
  }

  function atender(necesidad: Necesidad) {
    const t = marcaDeTiempo();
    const clave = claveNecesidades(mascota.id);
    const nuevo = aplicarAccion(leerEstado(leer("localStorage", clave), t), necesidad, t);
    escribir("localStorage", clave, serializarEstado(nuevo));
    setAhora(t);
    setChat((previo) =>
      [
        ...previo,
        nuevoMensaje({ autor: "usuario", texto: etiquetaAccion(necesidad, mascota.especie) }),
        nuevoMensaje({ autor: "mascota", texto: respuestaAccion(mascota.especie, necesidad, Math.random) }),
      ].slice(-MAX_MENSAJES),
    );
  }

  function cambiarCompanera(m: MascotaCompanera) {
    escribir("localStorage", CLAVE_SELECCION, m.id);
    setSelector(false);
    iniciarChat(m);
  }

  // Al aparecer (una vez por sesión del navegador): saludo + pista de que se puede tocar.
  const especie = mascota.especie;
  useEffect(() => {
    if (leer("sessionStorage", CLAVE_SALUDO)) return;
    const t = setTimeout(() => {
      escribir("sessionStorage", CLAVE_SALUDO, "1");
      if (temporizadorBurbuja.current) clearTimeout(temporizadorBurbuja.current);
      setBurbuja(mensajeBienvenida(especie, leer("localStorage", CLAVE_CONOCIDA) === null));
      temporizadorBurbuja.current = setTimeout(() => setBurbuja(null), DURACION_BIENVENIDA_MS);
    }, RETRASO_SALUDO_MS);
    return () => clearTimeout(t);
  }, [especie]);

  // Frase ocasional con el chat cerrado (y la pestaña visible).
  const mascotaId = mascota.id;
  useEffect(() => {
    if (abierto) return;
    const intervalo = setInterval(() => {
      if (document.hidden) return;
      const { valores } = leerNecesidades(mascotaId, Date.now());
      if (temporizadorBurbuja.current) clearTimeout(temporizadorBurbuja.current);
      setBurbuja(fraseOcasional(especie, valores, Math.random));
      temporizadorBurbuja.current = setTimeout(() => setBurbuja(null), DURACION_BURBUJA_MS);
    }, INTERVALO_FRASE_MS);
    return () => clearInterval(intervalo);
  }, [abierto, mascotaId, especie]);

  // Limpia el temporizador de la burbuja al desmontar.
  useEffect(
    () => () => {
      if (temporizadorBurbuja.current) clearTimeout(temporizadorBurbuja.current);
    },
    [],
  );

  // Con el chat abierto: refresco de barras, Escape, click fuera y foco inicial.
  useEffect(() => {
    if (!abierto) return;
    cerrarRef.current?.focus();
    const intervalo = setInterval(() => setAhora(Date.now()), INTERVALO_BARRAS_MS);
    function alTeclear(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAbierto(false);
        botonRef.current?.focus();
      }
    }
    function alPulsar(e: PointerEvent) {
      if (contenedorRef.current && !contenedorRef.current.contains(e.target as Node)) setAbierto(false);
    }
    document.addEventListener("keydown", alTeclear);
    document.addEventListener("pointerdown", alPulsar);
    return () => {
      clearInterval(intervalo);
      document.removeEventListener("keydown", alTeclear);
      document.removeEventListener("pointerdown", alPulsar);
    };
  }, [abierto]);

  // Lleva el chat al último mensaje.
  useEffect(() => {
    const lista = chatRef.current;
    if (lista) lista.scrollTop = lista.scrollHeight;
  }, [chat]);

  const otras = mascotas.filter((m) => m.id !== mascota.id);

  // ---- Arrastre (ratón y dedo) -------------------------------------------
  function tamanoVentana() {
    return { ancho: window.innerWidth, alto: window.innerHeight };
  }

  function alBajarPuntero(e: EventoPuntero<HTMLButtonElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    gesto.current = {
      puntero: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      inicio: { derecha: window.innerWidth - r.right, abajo: window.innerHeight - r.bottom },
      movido: false,
      ultima: null,
    };
    try {
      // Sigue recibiendo el movimiento aunque el dedo salga del botón.
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Algunos navegadores no lo permiten: el arrastre igual funciona sobre el botón.
    }
  }

  function alMoverPuntero(e: EventoPuntero<HTMLButtonElement>) {
    const g = gesto.current;
    if (!g || g.puntero !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.movido) {
      if (!superaUmbral(dx, dy)) return;
      g.movido = true;
      setBurbuja(null);
      setAbierto(false);
    }
    g.ultima = limitarPosicion({ derecha: g.inicio.derecha - dx, abajo: g.inicio.abajo - dy }, tamanoVentana(), BOTON);
    setArrastre(g.ultima);
  }

  function alSoltarPuntero(e: EventoPuntero<HTMLButtonElement>) {
    const g = gesto.current;
    if (!g || g.puntero !== e.pointerId) return;
    gesto.current = null;
    if (!g.movido) return;
    // Fue un arrastre: se guarda dónde quedó y se ignora el click que llega después.
    ignorarClick.current = e.type === "pointerup";
    if (g.ultima) escribir("localStorage", CLAVE_POSICION, serializarPosicion(g.ultima));
    setArrastre(null);
  }

  function volverASuLugar() {
    borrar("localStorage", CLAVE_POSICION);
  }

  // ---- Dónde se dibuja -----------------------------------------------------
  const [anchoTexto, altoTexto] = textoVentana?.split("x") ?? [];
  const ventana = textoVentana ? { ancho: Number(anchoTexto), alto: Number(altoTexto) } : null;
  const guardada = leerPosicion(textoPosicion);
  const posicion = arrastre ?? (guardada && ventana ? limitarPosicion(guardada, ventana, BOTON) : null);
  const orient = posicion && ventana ? orientacion(posicion, ventana, BOTON) : null;
  const haciaAbajo = orient?.vertical === "abajo";
  const aLaIzquierda = orient?.horizontal === "izquierda";

  let estiloContenedor: CSSProperties | undefined;
  if (posicion && ventana) {
    estiloContenedor = {
      ...(haciaAbajo
        ? { top: ventana.alto - posicion.abajo - BOTON.alto }
        : { bottom: posicion.abajo }),
      ...(aLaIzquierda
        ? { left: ventana.ancho - posicion.derecha - BOTON.ancho }
        : { right: posicion.derecha }),
    };
  }
  const clasesPosicion = posicion
    ? `${haciaAbajo ? "flex-col-reverse" : "flex-col"} ${aLaIzquierda ? "items-start" : "items-end"}`
    : "right-4 bottom-20 flex-col items-end sm:right-6 sm:bottom-6";
  const estiloPanel: CSSProperties | undefined = orient
    ? { maxHeight: `min(36rem, ${orient.altoDisponible}px)`, width: `min(20rem, ${orient.anchoDisponible}px)` }
    : undefined;
  const clasesBurbuja = `${haciaAbajo ? "top-full mt-3" : "bottom-full mb-3"} ${
    aLaIzquierda ? "left-2" : "right-2"
  } ${haciaAbajo ? (aLaIzquierda ? "rounded-tl-sm" : "rounded-tr-sm") : aLaIzquierda ? "rounded-bl-sm" : "rounded-br-sm"}`;

  return (
    <div
      ref={contenedorRef}
      style={estiloContenedor}
      className={`fixed z-40 flex gap-3 print:hidden ${clasesPosicion}`}
    >
      {abierto && (
        <section
          id={idPanel}
          role="dialog"
          aria-labelledby={idTitulo}
          style={estiloPanel}
          className="flex max-h-[min(36rem,calc(100dvh-10rem))] w-[min(20rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white text-slate-800 shadow-xl transition duration-200 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none"
        >
          {/* Encabezado */}
          <header className="flex items-center gap-3 border-b border-emerald-100 bg-emerald-50 px-3 py-2">
            <AvatarMascota url={mascota.url} nombre={mascota.nombre} especie={mascota.especie} avatar={mascota.avatar} tamano="sm" />
            <div className="min-w-0 flex-1">
              <h2 id={idTitulo} className="truncate font-semibold text-emerald-900">
                {mascota.nombre}
              </h2>
              <p className="text-xs text-emerald-700">Tu compañera</p>
            </div>
            <button
              ref={cerrarRef}
              type="button"
              onClick={() => cerrar()}
              aria-label="Cerrar chat"
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <Icono nombre="cerrar" className="size-5" />
            </button>
          </header>

          {/* Chat */}
          <ol
            ref={chatRef}
            aria-label={`Mensajes de ${mascota.nombre}`}
            aria-live="polite"
            className="flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-3 py-3"
          >
            {chat.map((m) => (
              <li
                key={m.id}
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm transition duration-200 starting:opacity-0 motion-reduce:transition-none ${
                  m.autor === "usuario"
                    ? "self-end rounded-br-sm bg-emerald-600 text-white"
                    : m.aviso
                      ? "self-start rounded-bl-sm bg-amber-50 text-amber-900 ring-1 ring-amber-200"
                      : "self-start rounded-bl-sm bg-slate-100"
                }`}
              >
                {m.aviso && <Icono nombre="vacuna" className="mr-1 inline size-4 align-[-3px]" />}
                {m.texto}
                {m.enlace && (
                  <>
                    {" "}
                    <Link
                      href={m.enlace}
                      onClick={() => cerrar(false)}
                      className="font-medium underline underline-offset-2"
                    >
                      Ver mi ficha
                    </Link>
                  </>
                )}
              </li>
            ))}
          </ol>

          {/* Necesidades y acciones */}
          <div className="border-t border-slate-100 px-3 py-3">
            {estado && (
              <ul className="mb-3 grid grid-cols-2 gap-x-3 gap-y-2" aria-label="Necesidades">
                {NECESIDADES.map((n) => {
                  const valor = Math.round(estado.valores[n]);
                  const etiqueta = etiquetaNecesidad(n, mascota.especie);
                  return (
                    <li key={n} className="min-w-0">
                      <div className="flex justify-between text-xs text-slate-600">
                        <span>{etiqueta}</span>
                        <span aria-hidden>{valor}%</span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={etiqueta}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={valor}
                        className="mt-0.5 h-2 overflow-hidden rounded-full bg-slate-100"
                      >
                        <div
                          className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${COLOR_NIVEL[nivel(valor)]}`}
                          style={{ width: `${valor}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="grid grid-cols-2 gap-2">
              {NECESIDADES.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => atender(n)}
                  className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2 py-1.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 active:scale-95 motion-reduce:active:scale-100"
                >
                  <Icono nombre={ICONO_ACCION[n]} className="size-4 shrink-0" />
                  {etiquetaAccion(n, mascota.especie)}
                </button>
              ))}
            </div>

            {otras.length > 0 && (
              <div className="mt-3">
                <button
                  type="button"
                  aria-expanded={selector}
                  onClick={() => setSelector((v) => !v)}
                  className="text-sm font-medium text-emerald-700 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                >
                  Cambiar compañera
                </button>
                {selector && (
                  <ul className="mt-2 flex flex-col gap-1" aria-label="Elegir compañera">
                    {otras.map((m) => (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => cambiarCompanera(m)}
                          className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-sm hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                        >
                          <AvatarMascota url={m.url} nombre={m.nombre} especie={m.especie} avatar={m.avatar} tamano="sm" />
                          <span className="min-w-0 truncate">{m.nombre}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {guardada && (
              <button
                type="button"
                onClick={volverASuLugar}
                className="mt-3 block text-sm font-medium text-slate-600 underline underline-offset-2 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                Volver a su lugar
              </button>
            )}
          </div>
        </section>
      )}

      <div className="relative">
        {/* Región viva para lectores de pantalla (la burbuja visible es decorativa). */}
        <p className="sr-only" aria-live="polite">
          {burbuja && !abierto ? `${mascota.nombre} dice: ${burbuja}` : ""}
        </p>
        {burbuja && !abierto && (
          <p
            aria-hidden
            className={`pointer-events-none absolute ${clasesBurbuja} w-max max-w-[min(14rem,calc(100vw-3rem))] rounded-2xl bg-white px-3 py-2 text-sm font-medium text-emerald-900 shadow-lg ring-1 ring-emerald-200 transition duration-300 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none`}
          >
            {burbuja}
          </p>
        )}
        <button
          ref={botonRef}
          type="button"
          onClick={() => {
            if (ignorarClick.current) {
              ignorarClick.current = false;
              return;
            }
            if (abierto) cerrar();
            else abrir();
          }}
          onPointerDown={alBajarPuntero}
          onPointerMove={alMoverPuntero}
          onPointerUp={alSoltarPuntero}
          onPointerCancel={alSoltarPuntero}
          title="Tócame para abrir el chat. Arrástrame para moverme."
          aria-label={abierto ? `Cerrar chat con ${mascota.nombre}` : `Abrir chat con ${mascota.nombre}`}
          aria-haspopup="dialog"
          aria-expanded={abierto}
          aria-controls={abierto ? idPanel : undefined}
          className={`relative block touch-none rounded-full shadow-lg ring-[3px] ring-emerald-500 transition select-none hover:scale-105 ${
            arrastre ? "scale-110 cursor-grabbing shadow-2xl" : "cursor-grab"
          } focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 motion-reduce:transition-none motion-reduce:hover:scale-100`}
        >
          {/* Halo que late hasta que el usuario abre el chat por primera vez. */}
          {!conocida && !abierto && !arrastre && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-emerald-400/40 motion-reduce:hidden"
            />
          )}
          <span aria-hidden className="pointer-events-none relative block">
            <AvatarMascota url={mascota.url} nombre={mascota.nombre} especie={mascota.especie} avatar={mascota.avatar} tamano="flotante" />
          </span>
          {mascota.avisos.length > 0 && (
            <span
              aria-hidden
              className="absolute -top-0.5 -right-0.5 size-4 rounded-full bg-red-500 ring-2 ring-white"
            />
          )}
        </button>
      </div>
    </div>
  );
}
