/**
 * Documentos PDF (@react-pdf/renderer). Se renderizan SOLO en el servidor
 * (Route Handlers de /api/pdf). Reciben datos ya calculados y formateados
 * por `src/lib/reportes` (tablas.ts), así que aquí solo hay presentación.
 *
 * Fuente: Helvetica estándar del PDF (codificación WinAnsi), que incluye
 * tildes, ñ, ¿ ¡ y "—". No usar emojis: no existen en esa fuente.
 */
import { Document, Font, Page, renderToBuffer, StyleSheet, Text, View } from "@react-pdf/renderer";
import { AVISO_REFERENCIAL } from "@/lib/dominio/esquema";
import { fichaCarnet, seccionesCarnet, textoEmision } from "@/lib/reportes/tablas";
import type { DatosCarnet, DocumentoTabular, SeccionTabla } from "@/lib/reportes/tipos";
import type { FechaISO } from "@/types/dominio";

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
  piePagina: { position: "absolute", bottom: 20, left: 36, right: 36, flexDirection: "row", justifyContent: "space-between", fontSize: 7, color: GRIS },
});

function Tabla({ seccion }: { seccion: SeccionTabla }) {
  const anchos = seccion.anchos ?? seccion.columnas.map(() => 1);
  return (
    <View style={s.seccion}>
      <Text style={s.tituloSeccion}>{seccion.titulo}</Text>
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

export function ReportePdf({ doc, emitido }: { doc: DocumentoTabular; emitido: FechaISO }) {
  return (
    <Document title={doc.titulo} author="VacuPet" language="es">
      <Page size="A4" style={s.pagina}>
        <Text style={s.marca}>VacuPet · Control de vacunas</Text>
        <Text style={s.titulo}>{doc.titulo}</Text>
        <Text style={s.subtitulo}>{doc.subtitulo}</Text>
        <Text style={s.subtitulo}>{textoEmision(emitido)}</Text>
        <View style={s.separador} />
        {doc.secciones.map((sec, i) => (
          <Tabla key={i} seccion={sec} />
        ))}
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
          {fichaCarnet(carnet).map(([etiqueta, valor]) => (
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

/** Genera el PDF de un informe. */
export function generarPdfReporte(doc: DocumentoTabular, emitido: FechaISO): Promise<Buffer> {
  return renderToBuffer(<ReportePdf doc={doc} emitido={emitido} />);
}

/** Genera el PDF del carnet de una mascota. */
export function generarPdfCarnet(carnet: DatosCarnet): Promise<Buffer> {
  return renderToBuffer(<CarnetPdf carnet={carnet} />);
}
