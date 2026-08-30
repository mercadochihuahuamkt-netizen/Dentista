import type { ImportacionTipo } from "@/types/models";

export interface ImportFieldDef {
  key: string;
  label: string;
  required: boolean;
}

export const IMPORT_FIELDS: Record<ImportacionTipo, ImportFieldDef[]> = {
  resultados_casilla: [
    { key: "clave_seccion", label: "Clave de sección", required: true },
    { key: "casilla_numero", label: "Número de casilla", required: true },
    { key: "casilla_tipo", label: "Tipo de casilla (básica por defecto)", required: false },
    { key: "partido_siglas", label: "Siglas del partido", required: true },
    { key: "votos", label: "Votos", required: true },
    { key: "lista_nominal", label: "Lista nominal (opcional)", required: false },
    { key: "votos_nulos", label: "Votos nulos (opcional)", required: false },
    { key: "votos_no_registrados", label: "Votos no registrados (opcional)", required: false },
  ],
  secciones: [
    { key: "clave_seccion", label: "Clave de sección", required: true },
    { key: "municipio_clave", label: "Clave de municipio", required: true },
    { key: "tipo", label: "Tipo (urbana/rural/mixta)", required: false },
    { key: "lista_nominal_actual", label: "Lista nominal", required: false },
  ],
  casillas: [
    { key: "clave_seccion", label: "Clave de sección", required: true },
    { key: "numero", label: "Número de casilla", required: true },
    { key: "tipo", label: "Tipo (basica/contigua/extraordinaria/especial)", required: false },
    { key: "ubicacion", label: "Ubicación", required: false },
  ],
  lista_nominal: [
    { key: "clave_seccion", label: "Clave de sección", required: true },
    { key: "casilla_numero", label: "Número de casilla", required: true },
    { key: "lista_nominal", label: "Lista nominal", required: true },
  ],
};

const SYNONYMS: Record<string, string[]> = {
  clave_seccion: ["seccion", "clave_de_seccion", "cve_seccion", "sección"],
  casilla_numero: ["casilla", "numero_casilla", "num_casilla", "no_casilla"],
  casilla_tipo: ["tipo_casilla"],
  partido_siglas: ["partido", "siglas", "siglas_partido"],
  votos: ["votos_totales", "total_votos"],
  lista_nominal: ["lista_nominal_actual", "ln"],
  votos_nulos: ["nulos"],
  votos_no_registrados: ["no_registrados", "candidatos_no_registrados"],
  municipio_clave: ["clave_municipio", "cve_municipio", "municipio"],
  tipo: ["tipo_seccion"],
  numero: ["numero_casilla", "no"],
  ubicacion: ["domicilio", "direccion"],
};

export function autoMatchHeader(fieldKey: string, normalizedHeaders: string[]): string | null {
  const candidates = [fieldKey, ...(SYNONYMS[fieldKey] ?? [])];
  for (const candidate of candidates) {
    const match = normalizedHeaders.find((h) => h === candidate);
    if (match) return match;
  }
  return null;
}
