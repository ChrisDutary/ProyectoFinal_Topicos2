"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import type { EstadoFormulario } from "@/acciones/tipos";
import { AvatarIlustrado, Icono } from "@/components/marca";
import { Campo, MensajeError, clasesBoton, clasesInput, idsDescripcion } from "@/components/ui";
import { useFormularioAccion } from "@/components/layout/useFormularioAccion";
import { avataresDe, type AvatarId } from "@/lib/marca/avatares";
import { avatarParaEspecie, especieValida } from "@/lib/ui/avatar";
import { errorFotoCliente } from "@/lib/ui/foto";
import { valorInicial } from "@/lib/ui/formulario";
import { ACCEPT_FOTO } from "@/lib/validacion/foto";
import type { Especie, Mascota } from "@/types/dominio";
import { AvatarMascota, NOMBRE_ESPECIE } from "./AvatarMascota";

type Props = {
  /** `crearMascota` o `actualizarMascota.bind(null, id)`. */
  accion: (prev: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;
  /** Fecha de hoy (America/Panama) calculada en el servidor: tope del date picker. */
  hoy: string;
  /** Solo en edición. */
  mascota?: Mascota;
  /** URL firmada de la foto actual (edición). */
  fotoActualUrl?: string | null;
  /** Hay vacunas registradas → no se puede cambiar la especie. */
  especieBloqueada?: boolean;
  /** Alta de la primera mascota: la casilla "compañera" viene marcada. */
  sugerirPrincipal?: boolean;
};

/** Campos de cada sección opcional (para abrirla si tiene datos o errores). */
const CAMPOS_MAS_SOBRE = ["sexo", "raza", "color", "peso_kg", "esterilizado"] as const;
const CAMPOS_SALUD = ["microchip", "alergias", "notas"] as const;

/** Valor del radio "esterilizado" a partir del dato guardado. */
function valorEsterilizado(valor: boolean | null | undefined): string {
  if (valor === true) return "si";
  if (valor === false) return "no";
  return "";
}

/** Formulario de crear / editar mascota (HU-04, HU-06). */
export function FormMascota(props: Props) {
  const [estado, enviar, pendiente] = useFormularioAccion(props.accion);
  // Se remonta (key) tras cada intento: el estado local (especie, avatar,
  // foto) se reinicia desde lo enviado.
  return <Formulario key={estado.intento} {...props} estado={estado} enviar={enviar} pendiente={pendiente} />;
}

function Formulario({
  hoy,
  mascota,
  fotoActualUrl,
  especieBloqueada = false,
  sugerirPrincipal = false,
  estado,
  enviar,
  pendiente,
}: Props & {
  estado: ReturnType<typeof useFormularioAccion>[0];
  enviar: (fd: FormData) => void;
  pendiente: boolean;
}) {
  const v = (campo: string, original?: string | number | null) =>
    valorInicial(estado.valores, campo, original);
  const err = (campo: string) => estado.errores?.[campo]?.[0];
  const editando = !!mascota;

  const [especie, setEspecie] = useState<Especie>(especieValida(v("especie", mascota?.especie ?? "perro")));
  const [avatar, setAvatar] = useState<AvatarId>(avatarParaEspecie(v("avatar", mascota?.avatar), especie));
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const [quitarFoto, setQuitarFoto] = useState(v("quitar_foto") === "on");

  const hayFoto = !!vistaPrevia || (!!fotoActualUrl && !quitarFoto);

  // Valores iniciales de los datos extra (lo enviado tras un error, o lo guardado).
  const inicial = {
    sexo: v("sexo", mascota?.sexo),
    raza: v("raza", mascota?.raza),
    color: v("color", mascota?.color),
    peso_kg: v("peso_kg", mascota?.peso_kg),
    esterilizado: v("esterilizado", valorEsterilizado(mascota?.esterilizado)),
    microchip: v("microchip", mascota?.microchip),
    alergias: v("alergias", mascota?.alergias),
    notas: v("notas", mascota?.notas),
  };
  const principalInicial = estado.valores
    ? estado.valores.principal === "on"
    : (mascota?.principal ?? sugerirPrincipal);
  const abrir = (campos: readonly (keyof typeof inicial)[]) =>
    campos.some((c) => inicial[c].trim() !== "" || !!err(c));

  function cambiarEspecie(nueva: Especie) {
    setEspecie(nueva);
    // Si el avatar elegido no es de la nueva especie, se usa el de por defecto.
    setAvatar((actual) => avatarParaEspecie(actual, nueva));
  }

  return (
    <form action={enviar} noValidate className="max-w-2xl space-y-4">
      <MensajeError>{estado.mensaje}</MensajeError>

      <Seccion titulo="Datos básicos" descripcion="Lo único obligatorio para registrar a tu mascota.">
        <Campo id="nombre" etiqueta="Nombre" error={err("nombre")}>
          <input
            id="nombre"
            name="nombre"
            type="text"
            required
            maxLength={60}
            autoComplete="off"
            defaultValue={v("nombre", mascota?.nombre)}
            aria-invalid={!!err("nombre")}
            aria-describedby={idsDescripcion("nombre", false, !!err("nombre"))}
            className={clasesInput(!!err("nombre"))}
          />
        </Campo>

        <fieldset className="space-y-1" aria-describedby={err("especie") ? "especie-error" : undefined}>
          <legend className="text-sm font-medium text-slate-800">Especie</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["perro", "gato"] as const).map((e) => (
              <label
                key={e}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm has-checked:border-emerald-500 has-checked:bg-emerald-50 has-focus-visible:outline-2 has-focus-visible:outline-emerald-600 has-disabled:cursor-not-allowed has-disabled:opacity-60"
              >
                <input
                  type="radio"
                  name="especie"
                  value={e}
                  required
                  checked={especie === e}
                  onChange={() => cambiarEspecie(e)}
                  disabled={especieBloqueada && mascota?.especie !== e}
                  className="accent-emerald-600"
                />
                <Icono nombre={e} className="size-5 shrink-0 text-emerald-700" />
                {NOMBRE_ESPECIE[e]}
              </label>
            ))}
          </div>
          {especieBloqueada && (
            <p className="text-xs text-slate-600">
              No se puede cambiar la especie porque ya tiene vacunas registradas.
            </p>
          )}
          {err("especie") && (
            <p id="especie-error" className="text-sm text-red-700">
              {err("especie")}
            </p>
          )}
        </fieldset>

        <Campo id="fecha_nacimiento" etiqueta="Fecha de nacimiento" error={err("fecha_nacimiento")}>
          <input
            id="fecha_nacimiento"
            name="fecha_nacimiento"
            type="date"
            required
            max={hoy}
            defaultValue={v("fecha_nacimiento", mascota?.fecha_nacimiento)}
            aria-invalid={!!err("fecha_nacimiento")}
            aria-describedby={idsDescripcion("fecha_nacimiento", false, !!err("fecha_nacimiento"))}
            className={clasesInput(!!err("fecha_nacimiento"))}
          />
        </Campo>
      </Seccion>

      <Seccion titulo="Foto y avatar" opcional>
        <SelectorAvatar
          especie={especie}
          avatar={avatar}
          onCambiar={setAvatar}
          hayFoto={hayFoto}
          error={err("avatar")}
        />
        <CampoFoto
          error={err("foto")}
          fotoActualUrl={fotoActualUrl}
          nombre={mascota?.nombre}
          especie={especie}
          avatar={avatar}
          vistaPrevia={vistaPrevia}
          onVistaPrevia={setVistaPrevia}
          quitar={quitarFoto}
          onQuitar={setQuitarFoto}
          avisoReelegir={!!estado.traiaFoto && !!estado.mensaje}
        />
      </Seccion>

      <SeccionPlegable
        titulo="Más sobre tu mascota"
        descripcion="Sexo, raza, color, peso y esterilización."
        abierta={abrir(CAMPOS_MAS_SOBRE)}
      >
        <OpcionesSegmentadas
          nombre="sexo"
          leyenda="Sexo"
          defecto={inicial.sexo}
          error={err("sexo")}
          opciones={[
            { valor: "macho", texto: "Macho" },
            { valor: "hembra", texto: "Hembra" },
            { valor: "", texto: "Sin indicar" },
          ]}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Campo id="raza" etiqueta="Raza" opcional ayuda="Ejemplo: Mestizo, Labrador" error={err("raza")}>
            <input
              id="raza"
              name="raza"
              type="text"
              maxLength={60}
              defaultValue={inicial.raza}
              aria-invalid={!!err("raza")}
              aria-describedby={idsDescripcion("raza", true, !!err("raza"))}
              className={clasesInput(!!err("raza"))}
            />
          </Campo>
          <Campo id="color" etiqueta="Color o pelaje" opcional ayuda="Ejemplo: negro con manchas blancas" error={err("color")}>
            <input
              id="color"
              name="color"
              type="text"
              maxLength={40}
              defaultValue={inicial.color}
              aria-invalid={!!err("color")}
              aria-describedby={idsDescripcion("color", true, !!err("color"))}
              className={clasesInput(!!err("color"))}
            />
          </Campo>
          <Campo id="peso_kg" etiqueta="Peso (kg)" opcional ayuda="Ejemplo: 4,5" error={err("peso_kg")}>
            <input
              id="peso_kg"
              name="peso_kg"
              type="text"
              inputMode="decimal"
              defaultValue={inicial.peso_kg}
              aria-invalid={!!err("peso_kg")}
              aria-describedby={idsDescripcion("peso_kg", true, !!err("peso_kg"))}
              className={clasesInput(!!err("peso_kg"))}
            />
          </Campo>
        </div>
        <OpcionesSegmentadas
          nombre="esterilizado"
          leyenda="¿Está esterilizado/a?"
          defecto={inicial.esterilizado}
          error={err("esterilizado")}
          opciones={[
            { valor: "si", texto: "Sí" },
            { valor: "no", texto: "No" },
            { valor: "", texto: "No sé" },
          ]}
        />
      </SeccionPlegable>

      <SeccionPlegable
        titulo="Salud"
        descripcion="Microchip, alergias o condiciones y notas para el veterinario."
        abierta={abrir(CAMPOS_SALUD)}
      >
        <Campo
          id="microchip"
          etiqueta="Número de microchip"
          opcional
          ayuda="Letras, números y guiones (hasta 30)."
          error={err("microchip")}
        >
          <input
            id="microchip"
            name="microchip"
            type="text"
            maxLength={30}
            autoComplete="off"
            spellCheck={false}
            defaultValue={inicial.microchip}
            aria-invalid={!!err("microchip")}
            aria-describedby={idsDescripcion("microchip", true, !!err("microchip"))}
            className={clasesInput(!!err("microchip"))}
          />
        </Campo>
        <Campo
          id="alergias"
          etiqueta="Alergias o condiciones"
          opcional
          ayuda="Ejemplo: alergia al pollo, epilepsia. Se destacará en su ficha."
          error={err("alergias")}
        >
          <textarea
            id="alergias"
            name="alergias"
            rows={2}
            maxLength={300}
            defaultValue={inicial.alergias}
            aria-invalid={!!err("alergias")}
            aria-describedby={idsDescripcion("alergias", true, !!err("alergias"))}
            className={clasesInput(!!err("alergias"))}
          />
        </Campo>
        <Campo id="notas" etiqueta="Notas" opcional ayuda="Hasta 500 caracteres." error={err("notas")}>
          <textarea
            id="notas"
            name="notas"
            rows={3}
            maxLength={500}
            defaultValue={inicial.notas}
            aria-invalid={!!err("notas")}
            aria-describedby={idsDescripcion("notas", true, !!err("notas"))}
            className={clasesInput(!!err("notas"))}
          />
        </Campo>
      </SeccionPlegable>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm has-checked:border-emerald-400 has-checked:bg-emerald-50 has-focus-visible:outline-2 has-focus-visible:outline-emerald-600">
        <input
          type="checkbox"
          name="principal"
          defaultChecked={principalInicial}
          aria-describedby="principal-ayuda"
          className="mt-0.5 size-5 shrink-0 accent-emerald-600"
        />
        <span className="min-w-0">
          <span className="block text-sm font-medium text-slate-900">Mostrar como mi mascota compañera</span>
          <span id="principal-ayuda" className="block text-xs text-slate-600">
            Aparece flotando en la app y te acompaña con avisos. Solo puede haber una; si marcas esta, deja de
            serlo la anterior.
          </span>
        </span>
      </label>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Link href={editando ? `/mascotas/${mascota.id}` : "/mascotas"} className={clasesBoton("secundario")}>
          Cancelar
        </Link>
        <button type="submit" className={clasesBoton("primario")} disabled={pendiente}>
          {pendiente ? "Guardando…" : editando ? "Guardar cambios" : "Registrar mascota"}
        </button>
      </div>
    </form>
  );
}

/** Tarjeta de una sección del formulario con título y descripción. */
function Seccion({
  titulo,
  descripcion,
  opcional = false,
  children,
}: {
  titulo: string;
  descripcion?: string;
  opcional?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          {titulo}
          {opcional && <span className="ml-1 text-sm font-normal text-slate-500">(opcional)</span>}
        </h2>
        {descripcion && <p className="text-sm text-slate-600">{descripcion}</p>}
      </div>
      {children}
    </section>
  );
}

/**
 * Sección opcional colapsable (<details>). Se abre sola si ya tiene datos
 * o algún error, para que el usuario no pierda de vista lo que debe corregir.
 */
function SeccionPlegable({
  titulo,
  descripcion,
  abierta,
  children,
}: {
  titulo: string;
  descripcion: string;
  abierta: boolean;
  children: ReactNode;
}) {
  return (
    <details
      open={abierta}
      className="group rounded-xl border border-slate-200 bg-white shadow-sm open:pb-4 sm:open:pb-6"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-xl p-4 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold text-slate-900">
            {titulo}
            <span className="ml-1 text-sm font-normal text-slate-500">(opcional)</span>
          </span>
          <span className="block text-sm text-slate-600">{descripcion}</span>
        </span>
        <Icono
          nombre="flecha-derecha"
          className="size-5 shrink-0 text-slate-500 transition-transform group-open:rotate-90"
        />
      </summary>
      <div className="space-y-4 px-4 sm:px-6">{children}</div>
    </details>
  );
}

/**
 * Grupo de radios con aspecto de botones segmentados (no controlado: el
 * formulario se remonta tras cada intento con `defecto` = lo enviado).
 */
function OpcionesSegmentadas({
  nombre,
  leyenda,
  opciones,
  defecto,
  error,
}: {
  nombre: string;
  leyenda: string;
  opciones: { valor: string; texto: string }[];
  defecto: string;
  error?: string;
}) {
  const idError = `${nombre}-error`;
  return (
    <fieldset id={nombre} className="space-y-1" aria-describedby={error ? idError : undefined}>
      <legend className="text-sm font-medium text-slate-800">
        {leyenda}
        <span className="ml-1 font-normal text-slate-500">(opcional)</span>
      </legend>
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
        {opciones.map((o) => (
          <label
            key={o.valor || "vacio"}
            className="flex min-h-11 min-w-0 cursor-pointer items-center justify-center rounded-md px-2 py-2 text-center text-sm text-slate-700 has-checked:bg-white has-checked:font-medium has-checked:text-emerald-800 has-checked:shadow-sm has-checked:ring-1 has-checked:ring-emerald-500 has-focus-visible:outline-2 has-focus-visible:outline-emerald-600"
          >
            <input
              type="radio"
              name={nombre}
              value={o.valor}
              defaultChecked={defecto === o.valor}
              className="sr-only"
            />
            {o.texto}
          </label>
        ))}
      </div>
      {error && (
        <p id={idError} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/**
 * Grilla de avatares ilustrados de la especie elegida (radios `name="avatar"`).
 * El radio va oculto visualmente pero sigue siendo navegable con teclado
 * (flechas) y el foco se ve en la tarjeta.
 */
function SelectorAvatar({
  especie,
  avatar,
  onCambiar,
  hayFoto,
  error,
}: {
  especie: Especie;
  avatar: AvatarId;
  onCambiar: (id: AvatarId) => void;
  hayFoto: boolean;
  error?: string;
}) {
  const opciones = avataresDe(especie);
  return (
    <fieldset
      id="avatar"
      className="scroll-mt-24 space-y-2"
      aria-describedby={`avatar-ayuda${error ? " avatar-error" : ""}`}
    >
      <legend className="text-sm font-medium text-slate-800">Avatar</legend>
      <p id="avatar-ayuda" className="text-xs text-slate-600">
        {hayFoto
          ? "Con foto, en la app se verá la foto. Este avatar queda guardado para cuando la quites."
          : "Si no subes foto, usaremos este avatar."}
      </p>
      <div className="grid grid-cols-3 gap-2 min-[420px]:grid-cols-4 sm:grid-cols-5">
        {opciones.map((a) => (
          <label
            key={a.id}
            className="group relative flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-xl border border-slate-200 bg-white p-2 text-center transition hover:border-emerald-300 has-checked:border-emerald-500 has-checked:bg-emerald-50 has-checked:ring-1 has-checked:ring-emerald-500 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-600"
          >
            <input
              type="radio"
              name="avatar"
              value={a.id}
              checked={avatar === a.id}
              onChange={() => onCambiar(a.id)}
              className="sr-only"
            />
            <span className="flex size-14 items-center justify-center rounded-full bg-stone-100 ring-1 ring-stone-200 group-has-checked:bg-emerald-50 group-has-checked:ring-emerald-200">
              <AvatarIlustrado avatarId={a.id} aria-hidden className="size-[80%]" />
            </span>
            <span className="w-full text-xs leading-tight text-slate-700 group-has-checked:font-medium group-has-checked:text-emerald-900">
              {a.nombre}
            </span>
            <Icono
              nombre="check"
              className="absolute top-1 right-1 hidden size-4 text-emerald-700 group-has-checked:block"
            />
          </label>
        ))}
      </div>
      {error && (
        <p id="avatar-error" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/**
 * Foto opcional con vista previa local y, en edición, opción de quitarla.
 * Valida en el navegador al elegir el archivo (formato y peso) y avisa al
 * instante; el servidor vuelve a validar igual.
 */
function CampoFoto({
  error,
  fotoActualUrl,
  nombre,
  especie,
  avatar,
  vistaPrevia,
  onVistaPrevia,
  quitar,
  onQuitar,
  avisoReelegir,
}: {
  error?: string;
  fotoActualUrl?: string | null;
  nombre?: string;
  especie: Especie;
  avatar: AvatarId;
  vistaPrevia: string | null;
  onVistaPrevia: (url: string | null) => void;
  quitar: boolean;
  onQuitar: (v: boolean) => void;
  avisoReelegir: boolean;
}) {
  const [errorCliente, setErrorCliente] = useState<string | null>(null);

  // Libera la URL temporal de la vista previa al cambiarla o desmontar.
  useEffect(() => {
    return () => {
      if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
    };
  }, [vistaPrevia]);

  const mostrada = vistaPrevia ?? (quitar ? null : fotoActualUrl ?? null);
  const ayuda = avisoReelegir
    ? "JPG, PNG o WEBP de hasta 2 MB. Vuelve a seleccionar la foto: por seguridad el navegador no la conserva."
    : "JPG, PNG o WEBP de hasta 2 MB.";
  const describedBy = [idsDescripcion("foto", true, !!error), errorCliente && "foto-alerta"]
    .filter(Boolean)
    .join(" ");

  return (
    <Campo id="foto" etiqueta="Foto" opcional ayuda={ayuda} error={error}>
      <div className="flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-center">
        {mostrada ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mostrada}
            alt={vistaPrevia ? "Vista previa de la foto elegida" : `Foto actual de ${nombre ?? "la mascota"}`}
            className="size-16 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
          />
        ) : (
          <AvatarMascota url={null} nombre={nombre || "Tu mascota"} especie={especie} avatar={avatar} tamano="md" />
        )}
        <input
          id="foto"
          name="foto"
          type="file"
          accept={ACCEPT_FOTO}
          aria-invalid={!!error || !!errorCliente}
          aria-describedby={describedBy || undefined}
          onChange={(e) => {
            const archivo = e.target.files?.[0];
            if (!archivo) {
              setErrorCliente(null);
              onVistaPrevia(null);
              return;
            }
            const problema = errorFotoCliente(archivo);
            if (problema) {
              e.target.value = ""; // no se envía un archivo inválido
              setErrorCliente(problema);
              onVistaPrevia(null);
              return;
            }
            setErrorCliente(null);
            onVistaPrevia(URL.createObjectURL(archivo));
          }}
          className="block w-full min-w-0 max-w-full text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-emerald-800 hover:file:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-emerald-600"
        />
      </div>
      {errorCliente && (
        <p
          id="foto-alerta"
          role="alert"
          className="mt-2 flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-800"
        >
          <Icono nombre="alerta" className="mt-0.5 size-4 shrink-0 text-red-600" />
          <span className="min-w-0">{errorCliente}</span>
        </p>
      )}
      {fotoActualUrl !== undefined && fotoActualUrl !== null && (
        <label className="mt-2 flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="quitar_foto"
            checked={quitar}
            onChange={(e) => onQuitar(e.target.checked)}
            className="size-4 accent-emerald-600"
          />
          Quitar la foto actual (se usará el avatar)
        </label>
      )}
    </Campo>
  );
}
