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
  eleccionSchema,
  resultadoCasillaSchema,
  casillaTotalesSchema,
} from "@/lib/validations/elecciones";

function normalize(formData: FormData) {
  const obj: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    obj[key] = value === "" ? undefined : value;
  }
  return obj;
}

export async function upsertEleccion(
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const raw = normalize(formData);
  if (raw.entidad_id === undefined) raw.entidad_id = null;
  const parsed = eleccionSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const supabase = await createClient();
  const query = id
    ? supabase.from("elecciones").update(parsed.data).eq("id", id)
    : supabase.from("elecciones").insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/elecciones");
  return { success: true };
}

export async function deleteEleccion(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("elecciones").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/elecciones");
  return { success: true };
}

export async function upsertResultado(
  eleccionId: string,
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const raw = normalize(formData);
  if (raw.partido_id === undefined) raw.partido_id = null;
  if (raw.candidatura_id === undefined) raw.candidatura_id = null;
  const parsed = resultadoCasillaSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const payload = { ...parsed.data, eleccion_id: eleccionId };
  const supabase = await createClient();
  const query = id
    ? supabase.from("resultados_casilla").update(payload).eq("id", id)
    : supabase.from("resultados_casilla").insert(payload);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath(`/elecciones/${eleccionId}`);
  return { success: true };
}

export async function deleteResultado(
  eleccionId: string,
  id: string
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("resultados_casilla").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath(`/elecciones/${eleccionId}`);
  return { success: true };
}

export async function upsertCasillaTotales(
  eleccionId: string,
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const parsed = casillaTotalesSchema.safeParse(normalize(formData));
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const payload = {
    ...parsed.data,
    eleccion_id: eleccionId,
    actualizado_en: new Date().toISOString(),
  };
  const supabase = await createClient();
  const query = id
    ? supabase.from("casilla_totales").update(payload).eq("id", id)
    : supabase.from("casilla_totales").insert(payload);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath(`/elecciones/${eleccionId}`);
  return { success: true };
}

export async function deleteCasillaTotales(
  eleccionId: string,
  id: string
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("casilla_totales").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath(`/elecciones/${eleccionId}`);
  return { success: true };
}
