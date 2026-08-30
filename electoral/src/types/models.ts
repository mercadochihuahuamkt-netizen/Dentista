export type UserRole = "administrador" | "analista" | "consulta";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  role: UserRole;
  is_active: boolean;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Entidad {
  id: string;
  clave: string;
  nombre: string;
  created_at: string;
  updated_at: string;
}

export interface Municipio {
  id: string;
  entidad_id: string;
  clave: string;
  nombre: string;
  created_at: string;
  updated_at: string;
}

export interface DistritoFederal {
  id: string;
  entidad_id: string;
  numero: number;
  cabecera: string | null;
  vigente_desde: number;
  vigente_hasta: number | null;
}

export interface DistritoLocal {
  id: string;
  entidad_id: string;
  numero: number;
  cabecera: string | null;
  vigente_desde: number;
  vigente_hasta: number | null;
}

export type SeccionTipo = "urbana" | "rural" | "mixta";

export interface Seccion {
  id: string;
  entidad_id: string;
  municipio_id: string;
  distrito_federal_id: string | null;
  distrito_local_id: string | null;
  clave_seccion: string;
  tipo: SeccionTipo;
  lista_nominal_actual: number | null;
  created_at: string;
  updated_at: string;
}

export type CasillaTipo = "basica" | "contigua" | "extraordinaria" | "especial";

export interface Casilla {
  id: string;
  seccion_id: string;
  tipo: CasillaTipo;
  numero: string;
  ubicacion: string | null;
}

export interface Partido {
  id: string;
  siglas: string;
  nombre: string;
  color_hex: string | null;
  logo_url: string | null;
  fecha_registro: string | null;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export type EleccionTipo =
  | "presidencial"
  | "gubernatura"
  | "diputacion_federal"
  | "diputacion_local"
  | "alcaldia"
  | "senaduria"
  | "otro";

export type EleccionAmbito = "federal" | "estatal" | "municipal";
export type EleccionEstado = "planeada" | "en_curso" | "cerrada";

export interface Eleccion {
  id: string;
  nombre: string;
  tipo: EleccionTipo;
  ambito: EleccionAmbito;
  entidad_id: string | null;
  anio: number;
  fecha: string;
  estado: EleccionEstado;
  created_at: string;
  updated_at: string;
}

export interface Coalicion {
  id: string;
  eleccion_id: string;
  nombre: string;
}

export interface ActorPolitico {
  id: string;
  nombre_completo: string;
  fecha_nacimiento: string | null;
  genero: string | null;
  foto_url: string | null;
  biografia: string | null;
  activo: boolean;
  creado_por: string | null;
  created_at: string;
  updated_at: string;
}

export interface TrayectoriaPolitica {
  id: string;
  actor_id: string;
  cargo: string;
  institucion: string | null;
  partido_id: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  descripcion: string | null;
}

export interface Candidatura {
  id: string;
  actor_id: string;
  eleccion_id: string;
  partido_id: string | null;
  coalicion_id: string | null;
  cargo_disputado: string;
  ambito: EleccionAmbito;
  entidad_id: string | null;
  municipio_id: string | null;
  distrito_federal_id: string | null;
  distrito_local_id: string | null;
  propietario_suplente: "propietario" | "suplente";
  votos_obtenidos: number | null;
  posicion_final: number | null;
  gano: boolean | null;
}

export interface ResultadoCasilla {
  id: string;
  eleccion_id: string;
  casilla_id: string;
  partido_id: string | null;
  coalicion_id: string | null;
  candidatura_id: string | null;
  votos: number;
}

export interface CasillaTotales {
  id: string;
  eleccion_id: string;
  casilla_id: string;
  lista_nominal: number;
  votos_totales: number;
  votos_nulos: number;
  votos_no_registrados: number;
}

export type MedioTipo = "periodico" | "portal" | "tv" | "radio" | "revista";
export type CoberturaGeografica = "nacional" | "estatal" | "municipal";

export interface MedioDigital {
  id: string;
  nombre: string;
  tipo: MedioTipo;
  cobertura_geografica: CoberturaGeografica;
  entidad_id: string | null;
  sitio_web: string | null;
  activo: boolean;
}

export type PropietarioTipo = "actor" | "medio";
export type Plataforma = "facebook" | "x" | "instagram" | "tiktok" | "youtube";

export interface RedSocialCuenta {
  id: string;
  propietario_tipo: PropietarioTipo;
  propietario_id: string;
  plataforma: Plataforma;
  usuario_handle: string | null;
  url: string | null;
  verificado: boolean;
  seguidores_actual: number;
}

export interface MetricaDigitalHistorico {
  id: string;
  cuenta_id: string;
  fecha: string;
  seguidores: number;
  publicaciones: number;
  likes: number;
  comentarios: number;
  compartidos: number;
  engagement_rate: number | null;
}

export interface Publicacion {
  id: string;
  cuenta_id: string;
  fecha: string;
  contenido_resumen: string | null;
  url: string | null;
  likes: number;
  comentarios: number;
  compartidos: number;
  alcance: number | null;
}

export type Sentimiento = "positivo" | "neutral" | "negativo";

export interface MencionMedio {
  id: string;
  medio_id: string;
  actor_id: string | null;
  partido_id: string | null;
  fecha: string;
  titulo: string;
  url: string | null;
  sentimiento: Sentimiento | null;
  resumen: string | null;
}

export type ImportacionTipo =
  | "resultados_casilla"
  | "lista_nominal"
  | "secciones"
  | "casillas";

export type ImportacionEstado =
  | "pendiente"
  | "validando"
  | "lista_para_confirmar"
  | "procesando"
  | "completado"
  | "error";

export interface Importacion {
  id: string;
  eleccion_id: string | null;
  tipo: ImportacionTipo;
  nombre_archivo: string;
  archivo_url: string | null;
  estado: ImportacionEstado;
  filas_totales: number;
  filas_validas: number;
  filas_error: number;
  errores: { fila: number; mensaje: string }[];
  usuario_id: string | null;
  created_at: string;
  finalizado_at: string | null;
}

export interface AuditLog {
  id: string;
  usuario_id: string | null;
  accion: "insert" | "update" | "delete";
  tabla_afectada: string;
  registro_id: string | null;
  detalles: unknown;
  created_at: string;
}

// Vistas de dashboard
export interface VwResultadoPartidoEleccion {
  eleccion_id: string;
  partido_id: string;
  siglas: string;
  partido_nombre: string;
  color_hex: string | null;
  votos: number;
}

export interface VwTotalesEleccion {
  eleccion_id: string;
  lista_nominal: number | null;
  votos_totales: number | null;
  votos_nulos: number | null;
  votos_no_registrados: number | null;
  participacion: number | null;
}

export interface VwNepEleccion {
  eleccion_id: string;
  nep: number | null;
}

export interface VwMargenVictoriaEleccion {
  eleccion_id: string;
  votos_primero: number | null;
  votos_segundo: number | null;
  total_votos: number | null;
  margen_victoria_pct: number | null;
}

export interface VwAvanceCapturaEleccion {
  eleccion_id: string;
  casillas_esperadas: number;
  casillas_capturadas: number;
  avance_pct: number | null;
}
