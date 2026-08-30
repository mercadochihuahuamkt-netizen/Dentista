"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  requireWriteProfile,
  requireAdminProfile,
  isProfile,
  formatZodError,
  type ActionResult,
} from "@/lib/actions/action-helpers";
import {
  entidadSchema,
  municipioSchema,
  distritoSchema,
  seccionSchema,
  casillaSchema,
} from "@/lib/validations/geografia";

function normalize(formData: FormData) {
  const obj: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    obj[key] = value === "" ? undefined : value;
  }
  return obj;
}

// ---------------------------------------------------------------------------
// Entidades
// ---------------------------------------------------------------------------
export async function upsertEntidad(
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const parsed = entidadSchema.safeParse(normalize(formData));
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const supabase = await createClient();
  const query = id
    ? supabase.from("entidades").update(parsed.data).eq("id", id)
    : supabase.from("entidades").insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/geografia");
  return { success: true };
}

export async function deleteEntidad(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("entidades").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/geografia");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Municipios
// ---------------------------------------------------------------------------
export async function upsertMunicipio(
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const parsed = municipioSchema.safeParse(normalize(formData));
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const supabase = await createClient();
  const query = id
    ? supabase.from("municipios").update(parsed.data).eq("id", id)
    : supabase.from("municipios").insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/geografia");
  return { success: true };
}

export async function deleteMunicipio(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("municipios").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/geografia");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Distritos (federales y locales comparten forma, se distingue por `ambito`)
// ---------------------------------------------------------------------------
export async function upsertDistrito(
  ambito: "federal" | "local",
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const raw = normalize(formData);
  if (raw.vigente_hasta === undefined) raw.vigente_hasta = null;
  const parsed = distritoSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const table = ambito === "federal" ? "distritos_federales" : "distritos_locales";
  const supabase = await createClient();
  const query = id
    ? supabase.from(table).update(parsed.data).eq("id", id)
    : supabase.from(table).insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/geografia/distritos");
  return { success: true };
}

export async function deleteDistrito(
  ambito: "federal" | "local",
  id: string
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const table = ambito === "federal" ? "distritos_federales" : "distritos_locales";
  const supabase = await createClient();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/geografia/distritos");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Secciones
// ---------------------------------------------------------------------------
export async function upsertSeccion(
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const raw = normalize(formData);
  if (raw.distrito_federal_id === undefined) raw.distrito_federal_id = null;
  if (raw.distrito_local_id === undefined) raw.distrito_local_id = null;
  const parsed = seccionSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const supabase = await createClient();
  const query = id
    ? supabase.from("secciones").update(parsed.data).eq("id", id)
    : supabase.from("secciones").insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/geografia/secciones");
  return { success: true };
}

export async function deleteSeccion(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("secciones").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/geografia/secciones");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Casillas
// ---------------------------------------------------------------------------
export async function upsertCasilla(
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const parsed = casillaSchema.safeParse(normalize(formData));
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const supabase = await createClient();
  const query = id
    ? supabase.from("casillas").update(parsed.data).eq("id", id)
    : supabase.from("casillas").insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/geografia/secciones");
  return { success: true };
}

export async function deleteCasilla(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("casillas").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/geografia/secciones");
  return { success: true };
}
