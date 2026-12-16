/**
 * Documentos PDF (@react-pdf/renderer). Se renderizan SOLO en el servidor
 * (Route Handlers de /api/pdf). Reciben datos ya calculados y formateados
 * por `src/lib/reportes` (tablas.ts), así que aquí solo hay presentación.
 * Sin emojis ni imágenes: solo texto y bloques de color.
 *
 * Fuente: Helvetica estándar del PDF (codificación WinAnsi), que incluye
 * tildes, ñ, ¿ ¡ y "—". No usar emojis: no existen en esa fuente.
 */
import { Document, Font, Page, renderToBuffer, StyleSheet, Text, View } from "@react-pdf/renderer";
import { AVISO_REFERENCIAL } from "@/lib/dominio/esquema";
import { fichaCarnet, seccionesCarnet, textoEmision } from "@/lib/reportes/tablas";
import type { BloqueMascotaPdf, DatosCarnet, DocumentoReporte, SeccionTabla } from "@/lib/reportes/tipos";
import type { FechaISO } from "@/types/dominio";
import { datosExtraMascota } from "@/components/mascotas/datosExtra";

// Sin guiones de corte de palabra ("Reemplaza-da"): en español se ve mal.
Font.registerHyphenationCallback((palabra) => [palabra]);

const VERDE = "#047857"; // emerald-700
const VERDE_CLARO = "#ecfdf5"; // emerald-50
const GRIS = "#475569"; // slate-600
const BORDE = "#cbd5e1"; // slate-300

const s = StyleSheet.create({
  pagina: { paddingTop: 36, paddingBottom: 48, paddingHorizontal: 36, fontSize: 9, fontFamily: "Helvetica", color: "#0f172a" },
  marca: { fontSize: 10, fontWeight: "bold", color: VERDE, marginBottom: 2 },
  titulo: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  subtitulo: { fontSize: 9, color: GRIS, marginBottom: 2 },
  separador: { borderBottomWidth: 2, borderBottomColor: VERDE, marginTop: 6, marginBottom: 12 },
  seccion: { marginBottom: 14 },
  tituloSeccion: { fontSize: 11, fontWeight: "bold", color: VERDE, marginBottom: 5 },
  tabla: { borderWidth: 1, borderColor: BORDE, borderRadius: 2 },
  fila: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: BORDE },
  filaUltima: { flexDirection: "row" },
  encabezado: { flexDirection: "row", backgroundColor: VERDE_CLARO, borderBottomWidth: 1, borderBottomColor: BORDE },
  celda: { paddingVertical: 4, paddingHorizontal: 4 },
  celdaEncabezado: { paddingVertical: 4, paddingHorizontal: 4, fontWeight: "bold" },
  vacio: { padding: 6, color: GRIS, fontStyle: "italic" },
  pie: { marginTop: 4, fontSize: 8, color: GRIS, textAlign: "right" },
  ficha: { flexDirection: "row", flexWrap: "wrap", borderWidth: 1, borderColor: BORDE, borderRadius: 2, padding: 6, marginBottom: 14 },
  fichaItem: { width: "25%", paddingVertical: 3, paddingHorizontal: 3 },
  fichaEtiqueta: { fontSize: 7, color: GRIS, textTransform: "uppercase" },
  fichaValor: { fontSize: 10, fontWeight: "bold" },
  aviso: { marginTop: 6, padding: 6, backgroundColor: "#f0f9ff", borderWidth: 1, borderColor: "#bae6fd", color: "#0c4a6e", fontSize: 8 },
  resumen: { fontSize: 11, lineHeight: 1.4, marginBottom: 8 },
  indicadores: { flexDirection: "row", marginBottom: 14 },
  indicador: { flex: 1, paddingVertical: 4, paddingHorizontal: 6, borderLeftWidth: 2, borderLeftColor: VERDE, marginRight: 6 },
  indicadorValor: { fontSize: 13, fontWeight: "bold" },
  mascota: { marginBottom: 6 },
  mascotaSiguiente: { borderTopWidth: 1, borderTopColor: BORDE, paddingTop: 12 },
  mascotaCabecera: { marginBottom: 8 },
  mascotaNombre: { fontSize: 14, fontWeight: "bold", color: VERDE, marginBottom: 2 },
  proteccion: { fontSize: 10, fontWeight: "bold", marginTop: 2 },
  gasto: { fontSize: 9, marginBottom: 10 },
  piePagina: { position: "absolute", bottom: 20, left: 36, right: 36, flexDirection: "row", justifyContent: "space-between", fontSize: 7, color: GRIS },
});

const FILAS_SIN_CORTE = 12;

function Tabla({ seccion }: { seccion: SeccionTabla }) {
  const anchos = seccion.anchos ?? seccion.columnas.map(() => 1);
  return (
    // Tablas cortas no se parten (evita un título o encabezado solo al pie de página);
    // las largas sí, y repiten el encabezado en la página siguiente.
    <View style={s.seccion} wrap={seccion.filas.length > FILAS_SIN_CORTE}>
      <Text style={s.tituloSeccion} minPresenceAhead={48}>
        {seccion.titulo}
      </Text>
      <View style={s.tabla}>
        <View style={s.encabezado} fixed>
          {seccion.columnas.map((c, i) => (
            <Text key={c} style={[s.celdaEncabezado, { flex: anchos[i] }]}>
              {c}
            </Text>
          ))}
        </View>
        {seccion.filas.length === 0 ? (
          <Text style={s.vacio}>{seccion.vacio}</Text>
        ) : (
          seccion.filas.map((fila, f) => (
            <View
              key={f}
              style={f === seccion.filas.length - 1 ? s.filaUltima : s.fila}
              wrap={false}
            >
              {fila.map((celda, i) => (
                <Text key={i} style={[s.celda, { flex: anchos[i] }]}>
                  {celda}
                </Text>
              ))}
            </View>
          ))
        )}
      </View>
      {seccion.pie && <Text style={s.pie}>{seccion.pie}</Text>}
    </View>
  );
}

function PiePagina({ emitido }: { emitido: FechaISO }) {
  return (
    <View style={s.piePagina} fixed>
      <Text>VacuPet · {textoEmision(emitido)}</Text>
      <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
    </View>
  );
}

/** Bloque de una mascota: cabecera con protección, secciones y gasto. */
function BloqueMascota({ bloque, primero }: { bloque: BloqueMascotaPdf; primero: boolean }) {
  return (
    <View style={primero ? s.mascota : [s.mascota, s.mascotaSiguiente]}>
      <View style={s.mascotaCabecera} wrap={false} minPresenceAhead={80}>
        <Text style={s.mascotaNombre}>{bloque.nombre}</Text>
        <Text style={s.subtitulo}>{bloque.linea}</Text>
        <Text style={s.proteccion}>{bloque.proteccion}</Text>
      </View>
      {bloque.secciones.map((sec, i) => (
        <Tabla key={i} seccion={sec} />
      ))}
      <Text style={s.gasto}>{bloque.gasto}</Text>
    </View>
  );
}

export function ReportePdf({ doc, emitido }: { doc: DocumentoReporte; emitido: FechaISO }) {
  return (
    <Document title={doc.titulo} author="VacuPet" language="es">
      <Page size="A4" style={s.pagina}>
        <Text style={s.marca}>VacuPet · Control de vacunas</Text>
        <Text style={s.titulo}>{doc.titulo}</Text>
        <Text style={s.subtitulo}>{doc.subtitulo}</Text>
        <Text style={s.subtitulo}>{textoEmision(emitido)}</Text>
        <View style={s.separador} />
        <Text style={s.resumen}>{doc.resumen}</Text>
        <View style={s.indicadores}>
          {doc.indicadores.map(([etiqueta, valor]) => (
            <View key={etiqueta} style={s.indicador}>
              <Text style={s.fichaEtiqueta}>{etiqueta}</Text>
              <Text style={s.indicadorValor}>{valor}</Text>
            </View>
          ))}
        </View>
        {doc.mascotas.map((m, i) => (
          <BloqueMascota key={i} bloque={m} primero={i === 0} />
        ))}
        <View style={[s.mascota, s.mascotaSiguiente]}>
          <Text style={s.mascotaNombre} minPresenceAhead={80}>
            Todas tus mascotas
          </Text>
          {doc.generales.map((sec, i) => (
            <Tabla key={i} seccion={sec} />
          ))}
        </View>
        <Text style={s.aviso}>{AVISO_REFERENCIAL}</Text>
        <PiePagina emitido={emitido} />
      </Page>
    </Document>
  );
}

export function CarnetPdf({ carnet }: { carnet: DatosCarnet }) {
  return (
    <Document title={`Carnet de vacunación · ${carnet.mascota.nombre}`} author="VacuPet" language="es">
      <Page size="A4" style={s.pagina}>
        <Text style={s.marca}>VacuPet · Carnet digital de vacunación</Text>
        <Text style={s.titulo}>{carnet.mascota.nombre}</Text>
        <Text style={s.subtitulo}>{textoEmision(carnet.emitido)}</Text>
        <View style={s.separador} />
        <View style={s.ficha}>
          {[...fichaCarnet(carnet), ...datosExtraMascota(carnet.mascota)].map(([etiqueta, valor]) => (
            <View key={etiqueta} style={s.fichaItem}>
              <Text style={s.fichaEtiqueta}>{etiqueta}</Text>
              <Text style={s.fichaValor}>{valor}</Text>
            </View>
          ))}
        </View>
        {seccionesCarnet(carnet).map((sec, i) => (
          <Tabla key={i} seccion={sec} />
        ))}
        <Text style={s.aviso}>{AVISO_REFERENCIAL}</Text>
        <PiePagina emitido={carnet.emitido} />
      </Page>
    </Document>
  );
}

/** Genera el PDF del reporte por mascota. */
export function generarPdfReporte(doc: DocumentoReporte, emitido: FechaISO): Promise<Buffer> {
  return renderToBuffer(<ReportePdf doc={doc} emitido={emitido} />);
}

/** Genera el PDF del carnet de una mascota. */
export function generarPdfCarnet(carnet: DatosCarnet): Promise<Buffer> {
  return renderToBuffer(<CarnetPdf carnet={carnet} />);
}
