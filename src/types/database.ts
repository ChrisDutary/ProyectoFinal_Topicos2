/**
 * Tipos de la base de datos (escritos a mano a partir de
 * supabase/migrations/0001_esquema_inicial.sql).
 * Si cambia el esquema, actualizar este archivo.
 * Fechas `date` → string "YYYY-MM-DD"; `numeric` → number.
 */

export type Especie = "perro" | "gato";
export type SexoMascota = "macho" | "hembra";

export type CatalogoVacunaRow = {
  id: string;
  codigo: string;
  nombre: string;
  especie: Especie;
  edad_minima_semanas: number;
  dosis_iniciales: number;
  intervalo_inicial_semanas: number | null;
  intervalo_refuerzo_meses: number;
  obligatoria: boolean;
  enfermedad_que_previene: string;
  descripcion: string;
  created_at: string;
};

export type MascotaRow = {
  id: string;
  user_id: string;
  nombre: string;
  especie: Especie;
  raza: string | null;
  fecha_nacimiento: string;
  peso_kg: number | null;
  foto_path: string | null;
  /** Avatar ilustrado elegido (migración 0002). Ver src/lib/marca/avatares.ts. */
  avatar: string | null;
  /** Datos extra opcionales (migración 0003). */
  sexo: SexoMascota | null;
  esterilizado: boolean | null;
  color: string | null;
  microchip: string | null;
  alergias: string | null;
  notas: string | null;
  /** Mascota "compañera" que aparece flotando en la app (máx. una por usuario). */
  principal: boolean;
  created_at: string;
  updated_at: string;
};

export type VacunaAplicadaRow = {
  id: string;
  user_id: string;
  mascota_id: string;
  vacuna_id: string;
  fecha_aplicacion: string;
  proxima_fecha: string;
  veterinario: string | null;
  lote: string | null;
  costo: number | null;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
};

type Opcionales<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type MascotaInsert = Opcionales<
  MascotaRow,
  | "id"
  | "raza"
  | "peso_kg"
  | "foto_path"
  | "avatar"
  | "sexo"
  | "esterilizado"
  | "color"
  | "microchip"
  | "alergias"
  | "notas"
  | "principal"
  | "created_at"
  | "updated_at"
>;
export type VacunaAplicadaInsert = Opcionales<
  VacunaAplicadaRow,
  "id" | "veterinario" | "lote" | "costo" | "observaciones" | "created_at" | "updated_at"
>;

export type Database = {
  public: {
    Tables: {
      catalogo_vacunas: {
        Row: CatalogoVacunaRow;
        Insert: Opcionales<CatalogoVacunaRow, "id" | "created_at" | "intervalo_inicial_semanas">;
        Update: Partial<CatalogoVacunaRow>;
        Relationships: [];
      };
      mascotas: {
        Row: MascotaRow;
        Insert: MascotaInsert;
        Update: Partial<MascotaRow>;
        Relationships: [];
      };
      vacunas_aplicadas: {
        Row: VacunaAplicadaRow;
        Insert: VacunaAplicadaInsert;
        Update: Partial<VacunaAplicadaRow>;
        Relationships: [
          {
            foreignKeyName: "vacunas_aplicadas_mascota_id_fkey";
            columns: ["mascota_id"];
            isOneToOne: false;
            referencedRelation: "mascotas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vacunas_aplicadas_vacuna_id_fkey";
            columns: ["vacuna_id"];
            isOneToOne: false;
            referencedRelation: "catalogo_vacunas";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
