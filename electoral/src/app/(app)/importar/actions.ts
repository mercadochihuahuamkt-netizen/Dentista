"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireWriteProfile, isProfile } from "@/lib/actions/action-helpers";
import { parseSpreadsheet } from "@/lib/import/parse-file";
import { IMPORT_FIELDS, autoMatchHeader } from "@/lib/import/fields";
import { normalizeKey } from "@/lib/import/normalize";
import {
  buildLookups,
  validateRows,
  type ValidatedResultado,
  type ValidatedSeccion,
  type ValidatedCasilla,
  type ValidatedListaNominal,
} from "@/lib/import/validate";
import type { Importacion, ImportacionTipo } from "@/types/models";

const ALLOWED_EXTENSIONS = ["csv", "xlsx", "xls"];
const MAX_FILE_BYTES = 15 * 1024 * 1024;

export interface StartImportResult {
  error?: string;
  importacionId?: string;
  headers?: string[];
  mapping?: Record<string, string | null>;
  totalRows?: number;
  previewRows?: Record<string, string>[];
}

export async function startImport(formData: FormData): Promise<StartImportResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return { error: profile.error };

  const tipo = String(formData.get("tipo") ?? "") as ImportacionTipo;
  const entidadId = String(formData.get("entidad_id") ?? "");
  const eleccionId = String(formData.get("eleccion_id") ?? "") || null;
  const file = formData.get("file") as File | null;

  if (!IMPORT_FIELDS[tipo]) return { error: "Tipo de importación inválido." };
  if (!entidadId) return { error: "Selecciona una entidad." };
  if ((tipo === "resultados_casilla" || tipo === "lista_nominal") && !eleccionId) {
    return { error: "Selecciona una elección." };
  }
  if (!file || file.size === 0) return { error: "Selecciona un archivo." };
  if (file.size > MAX_FILE_BYTES) return { error: "El archivo supera el límite de 15 MB." };
  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { error: "Formato no soportado. Usa .csv, .xlsx o .xls." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  let parsed;
  try {
    parsed = await parseSpreadsheet(buffer, file.name);
  } catch {
    return { error: "No se pudo leer el archivo. Verifica que no esté dañado." };
  }
  if (parsed.rows.length === 0) return { error: "El archivo no tiene filas de datos." };
  if (parsed.rows.length > 50000) {
    return { error: "El archivo supera el límite de 50,000 filas por carga." };
  }

  const supabase = await createClient();

  const { data: importacion, error: insertError } = await supabase
    .from("importaciones")
    .insert({
      eleccion_id: eleccionId,
      tipo,
      nombre_archivo: file.name,
      estado: "validando",
      filas_totales: parsed.rows.length,
      usuario_id: profile.id,
    })
    .select("id")
    .single<{ id: string }>();
  if (insertError || !importacion) return { error: insertError?.message ?? "Error al iniciar la importación." };

  const path = `${importacion.id}/${file.name}`;
  const { error: uploadError } = await supabase.storage
    .from("importaciones")
    .upload(path, buffer, { contentType: file.type || "application/octet-stream" });
  if (!uploadError) {
    await supabase.from("importaciones").update({ archivo_url: path }).eq("id", importacion.id);
  }

  const normalizedHeaders = parsed.headers.map(normalizeKey);
  const mapping: Record<string, string | null> = {};
  for (const field of IMPORT_FIELDS[tipo]) {
    const matchedNormalized = autoMatchHeader(field.key, normalizedHeaders);
    const matchIndex = matchedNormalized ? normalizedHeaders.indexOf(matchedNormalized) : -1;
    mapping[field.key] = matchIndex >= 0 ? parsed.headers[matchIndex] : null;
  }

  revalidatePath("/importar");
  return {
    importacionId: importacion.id,
    headers: parsed.headers,
    mapping,
    totalRows: parsed.rows.length,
    previewRows: parsed.rows.slice(0, 8),
  };
}

async function reparse(importacionId: string) {
  const supabase = await createClient();
  const { data: importacion } = await supabase
    .from("importaciones")
    .select("*")
    .eq("id", importacionId)
    .single<Importacion>();
  if (!importacion || !importacion.archivo_url) {
    throw new Error("Importación no encontrada o sin archivo asociado.");
  }
  const { data: fileBlob, error } = await supabase.storage
    .from("importaciones")
    .download(importacion.archivo_url);
  if (error || !fileBlob) throw new Error("No se pudo recuperar el archivo original.");
  const buffer = Buffer.from(await fileBlob.arrayBuffer());
  const parsed = await parseSpreadsheet(buffer, importacion.nombre_archivo);
  return { supabase, importacion, parsed };
}

export interface ValidateImportResult {
  error?: string;
  filasValidas?: number;
  filasError?: number;
  errores?: { fila: number; mensaje: string }[];
}

export async function validateImport(
  importacionId: string,
  mapping: Record<string, string | null>,
  entidadId: string
): Promise<ValidateImportResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return { error: profile.error };

  const { supabase, importacion, parsed } = await reparse(importacionId);
  const lookups = await buildLookups(supabase, entidadId);
  const { valid, errors } = validateRows(
    importacion.tipo,
    parsed.rows,
    mapping,
    lookups,
    entidadId
  );

  await supabase
    .from("importaciones")
    .update({
      estado: "lista_para_confirmar",
      filas_validas: valid.length,
      filas_error: errors.length,
      errores: errors.slice(0, 100),
    })
    .eq("id", importacionId);

  revalidatePath("/importar");
  return { filasValidas: valid.length, filasError: errors.length, errores: errors.slice(0, 20) };
}

export interface CommitImportResult {
  error?: string;
  success?: boolean;
  filasInsertadas?: number;
}

export async function commitImport(
  importacionId: string,
  mapping: Record<string, string | null>,
  entidadId: string
): Promise<CommitImportResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return { error: profile.error };

  const { supabase, importacion, parsed } = await reparse(importacionId);
  const lookups = await buildLookups(supabase, entidadId);
  const { valid, errors } = validateRows(
    importacion.tipo,
    parsed.rows,
    mapping,
    lookups,
    entidadId
  );

  await supabase.from("importaciones").update({ estado: "procesando" }).eq("id", importacionId);

  // La confirmación ya fue autorizada por requireWriteProfile() (admin o
  // analista). El reemplazo de resultados_casilla requiere DELETE, que la
  // política RLS reserva a Administrador; usamos el cliente con service
  // role para esta escritura interna del sistema, ya autorizada arriba.
  const admin = createAdminClient();

  try {
    if (importacion.tipo === "resultados_casilla") {
      const rows = valid as ValidatedResultado[];
      const casillaIds = Array.from(new Set(rows.map((r) => r.casilla_id)));
      // Reemplaza los totales previamente importados (candidatura_id nulo)
      // para las casillas incluidas en este archivo.
      if (casillaIds.length) {
        await admin
          .from("resultados_casilla")
          .delete()
          .eq("eleccion_id", importacion.eleccion_id)
          .in("casilla_id", casillaIds)
          .is("candidatura_id", null);
      }
      await insertInChunks(admin, "resultados_casilla", rows.map((r) => ({
        eleccion_id: importacion.eleccion_id,
        casilla_id: r.casilla_id,
        partido_id: r.partido_id,
        votos: r.votos,
      })));

      const totalesPorCasilla = new Map<string, { lista_nominal?: number; votos_nulos?: number; votos_no_registrados?: number; votos_totales: number }>();
      for (const r of rows) {
        const acc = totalesPorCasilla.get(r.casilla_id) ?? { votos_totales: 0 };
        acc.votos_totales += r.votos;
        if (r.lista_nominal !== undefined) acc.lista_nominal = r.lista_nominal;
        if (r.votos_nulos !== undefined) acc.votos_nulos = r.votos_nulos;
        if (r.votos_no_registrados !== undefined) acc.votos_no_registrados = r.votos_no_registrados;
        totalesPorCasilla.set(r.casilla_id, acc);
      }
      const totalesRows = Array.from(totalesPorCasilla.entries())
        .filter(([, v]) => v.lista_nominal !== undefined)
        .map(([casilla_id, v]) => ({
          eleccion_id: importacion.eleccion_id,
          casilla_id,
          lista_nominal: v.lista_nominal ?? 0,
          votos_totales: v.votos_totales,
          votos_nulos: v.votos_nulos ?? 0,
          votos_no_registrados: v.votos_no_registrados ?? 0,
          actualizado_en: new Date().toISOString(),
        }));
      if (totalesRows.length) {
        await upsertInChunks(admin, "casilla_totales", totalesRows, "eleccion_id,casilla_id");
      }
    }

    if (importacion.tipo === "secciones") {
      const rows = valid as ValidatedSeccion[];
      await upsertInChunks(admin, "secciones", rows, "entidad_id,clave_seccion");
    }

    if (importacion.tipo === "casillas") {
      const rows = valid as ValidatedCasilla[];
      await upsertInChunks(admin, "casillas", rows, "seccion_id,tipo,numero");
    }

    if (importacion.tipo === "lista_nominal") {
      const rows = valid as ValidatedListaNominal[];
      const payload = rows.map((r) => ({
        eleccion_id: importacion.eleccion_id,
        casilla_id: r.casilla_id,
        lista_nominal: r.lista_nominal,
        actualizado_en: new Date().toISOString(),
      }));
      await upsertInChunks(admin, "casilla_totales", payload, "eleccion_id,casilla_id");
    }
  } catch (e) {
    await supabase
      .from("importaciones")
      .update({ estado: "error", finalizado_at: new Date().toISOString() })
      .eq("id", importacionId);
    return { error: e instanceof Error ? e.message : "Error al confirmar la importación." };
  }

  await supabase
    .from("importaciones")
    .update({
      estado: "completado",
      filas_validas: valid.length,
      filas_error: errors.length,
      finalizado_at: new Date().toISOString(),
    })
    .eq("id", importacionId);

  revalidatePath("/importar");
  revalidatePath("/");
  if (importacion.eleccion_id) revalidatePath(`/elecciones/${importacion.eleccion_id}`);
  return { success: true, filasInsertadas: valid.length };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function insertInChunks(supabase: any, table: string, rows: object[], size = 500) {
  for (let i = 0; i < rows.length; i += size) {
    const chunk = rows.slice(i, i + size);
    const { error } = await supabase.from(table).insert(chunk);
    if (error) throw new Error(`Error insertando en ${table}: ${error.message}`);
  }
}

async function upsertInChunks(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  table: string,
  rows: object[],
  onConflict: string,
  size = 500
) {
  for (let i = 0; i < rows.length; i += size) {
    const chunk = rows.slice(i, i + size);
    const { error } = await supabase.from(table).upsert(chunk, { onConflict });
    if (error) throw new Error(`Error guardando en ${table}: ${error.message}`);
  }
}
