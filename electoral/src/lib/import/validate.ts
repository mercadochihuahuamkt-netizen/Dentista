import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ImportacionTipo } from "@/types/models";

export interface ImportError {
  fila: number;
  mensaje: string;
}

export interface Lookups {
  partidoIdBySiglas: Map<string, string>;
  municipioIdByClave: Map<string, string>;
  seccionIdByClave: Map<string, string>;
  casillaIdByKey: Map<string, string>; // `${seccion_id}|${tipo}|${numero}`
}

export async function buildLookups(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: SupabaseClient<any>,
  entidadId: string
): Promise<Lookups> {
  const [{ data: partidos }, { data: municipios }, { data: secciones }] = await Promise.all([
    supabase.from("partidos").select("id,siglas"),
    supabase.from("municipios").select("id,clave").eq("entidad_id", entidadId),
    supabase.from("secciones").select("id,clave_seccion").eq("entidad_id", entidadId),
  ]);

  const partidoIdBySiglas = new Map<string, string>(
    (partidos ?? []).map((p: { id: string; siglas: string }) => [
      p.siglas.trim().toUpperCase(),
      p.id,
    ])
  );
  const municipioIdByClave = new Map<string, string>(
    (municipios ?? []).map((m: { id: string; clave: string }) => [m.clave.trim(), m.id])
  );
  const seccionIdByClave = new Map<string, string>(
    (secciones ?? []).map((s: { id: string; clave_seccion: string }) => [
      s.clave_seccion.trim(),
      s.id,
    ])
  );

  const seccionIds = Array.from(seccionIdByClave.values());
  const { data: casillas } = seccionIds.length
    ? await supabase
        .from("casillas")
        .select("id,tipo,numero,seccion_id")
        .in("seccion_id", seccionIds)
    : { data: [] as { id: string; tipo: string; numero: string; seccion_id: string }[] };

  const casillaIdByKey = new Map<string, string>(
    (casillas ?? []).map((c: { id: string; tipo: string; numero: string; seccion_id: string }) => [
      `${c.seccion_id}|${c.tipo}|${c.numero.trim()}`,
      c.id,
    ])
  );

  return { partidoIdBySiglas, municipioIdByClave, seccionIdByClave, casillaIdByKey };
}

function applyMapping(
  row: Record<string, string>,
  mapping: Record<string, string | null>
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [field, header] of Object.entries(mapping)) {
    out[field] = header ? (row[header] ?? "").trim() : "";
  }
  return out;
}

export interface ValidatedResultado {
  casilla_id: string;
  partido_id: string;
  votos: number;
  lista_nominal?: number;
  votos_nulos?: number;
  votos_no_registrados?: number;
}
export interface ValidatedSeccion {
  entidad_id: string;
  municipio_id: string;
  clave_seccion: string;
  tipo: "urbana" | "rural" | "mixta";
  lista_nominal_actual: number | null;
}
export interface ValidatedCasilla {
  seccion_id: string;
  tipo: "basica" | "contigua" | "extraordinaria" | "especial";
  numero: string;
  ubicacion: string | null;
}
export interface ValidatedListaNominal {
  casilla_id: string;
  lista_nominal: number;
}

export function validateRows(
  tipo: ImportacionTipo,
  rows: Record<string, string>[],
  mapping: Record<string, string | null>,
  lookups: Lookups,
  entidadId: string
): { valid: unknown[]; errors: ImportError[] } {
  const errors: ImportError[] = [];
  const valid: unknown[] = [];

  rows.forEach((rawRow, index) => {
    const fila = index + 2; // fila 1 = encabezados
    const row = applyMapping(rawRow, mapping);

    if (tipo === "resultados_casilla") {
      const claveSeccion = row.clave_seccion;
      const casillaTipo = row.casilla_tipo || "basica";
      const numero = row.casilla_numero;
      const siglas = row.partido_siglas?.toUpperCase();
      const votos = Number(row.votos);

      const seccionId = lookups.seccionIdByClave.get(claveSeccion);
      if (!seccionId) return errors.push({ fila, mensaje: `Sección "${claveSeccion}" no existe` });
      const casillaId = lookups.casillaIdByKey.get(`${seccionId}|${casillaTipo}|${numero}`);
      if (!casillaId)
        return errors.push({ fila, mensaje: `Casilla "${numero}" (${casillaTipo}) no existe en la sección ${claveSeccion}` });
      const partidoId = lookups.partidoIdBySiglas.get(siglas);
      if (!partidoId) return errors.push({ fila, mensaje: `Partido "${row.partido_siglas}" no existe` });
      if (!Number.isFinite(votos) || votos < 0)
        return errors.push({ fila, mensaje: `Votos inválidos: "${row.votos}"` });

      const item: ValidatedResultado = { casilla_id: casillaId, partido_id: partidoId, votos };
      if (row.lista_nominal) item.lista_nominal = Number(row.lista_nominal);
      if (row.votos_nulos) item.votos_nulos = Number(row.votos_nulos);
      if (row.votos_no_registrados) item.votos_no_registrados = Number(row.votos_no_registrados);
      valid.push(item);
    }

    if (tipo === "secciones") {
      const claveSeccion = row.clave_seccion;
      const municipioId = lookups.municipioIdByClave.get(row.municipio_clave);
      if (!claveSeccion) return errors.push({ fila, mensaje: "Clave de sección vacía" });
      if (!municipioId)
        return errors.push({ fila, mensaje: `Municipio "${row.municipio_clave}" no existe` });
      const tipoSeccion = (row.tipo || "urbana").toLowerCase();
      if (!["urbana", "rural", "mixta"].includes(tipoSeccion))
        return errors.push({ fila, mensaje: `Tipo de sección inválido: "${row.tipo}"` });

      const item: ValidatedSeccion = {
        entidad_id: entidadId,
        municipio_id: municipioId,
        clave_seccion: claveSeccion,
        tipo: tipoSeccion as ValidatedSeccion["tipo"],
        lista_nominal_actual: row.lista_nominal_actual ? Number(row.lista_nominal_actual) : null,
      };
      valid.push(item);
    }

    if (tipo === "casillas") {
      const seccionId = lookups.seccionIdByClave.get(row.clave_seccion);
      if (!seccionId)
        return errors.push({ fila, mensaje: `Sección "${row.clave_seccion}" no existe` });
      if (!row.numero) return errors.push({ fila, mensaje: "Número de casilla vacío" });
      const tipoCasilla = (row.tipo || "basica").toLowerCase();
      if (!["basica", "contigua", "extraordinaria", "especial"].includes(tipoCasilla))
        return errors.push({ fila, mensaje: `Tipo de casilla inválido: "${row.tipo}"` });

      const item: ValidatedCasilla = {
        seccion_id: seccionId,
        tipo: tipoCasilla as ValidatedCasilla["tipo"],
        numero: row.numero,
        ubicacion: row.ubicacion || null,
      };
      valid.push(item);
    }

    if (tipo === "lista_nominal") {
      const seccionId = lookups.seccionIdByClave.get(row.clave_seccion);
      if (!seccionId)
        return errors.push({ fila, mensaje: `Sección "${row.clave_seccion}" no existe` });
      const casillaId = lookups.casillaIdByKey.get(`${seccionId}|basica|${row.casilla_numero}`);
      if (!casillaId)
        return errors.push({ fila, mensaje: `Casilla "${row.casilla_numero}" no existe en la sección ${row.clave_seccion}` });
      const listaNominal = Number(row.lista_nominal);
      if (!Number.isFinite(listaNominal) || listaNominal < 0)
        return errors.push({ fila, mensaje: `Lista nominal inválida: "${row.lista_nominal}"` });

      const item: ValidatedListaNominal = { casilla_id: casillaId, lista_nominal: listaNominal };
      valid.push(item);
    }
  });

  return { valid, errors };
}
