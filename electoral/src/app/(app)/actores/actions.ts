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
import { actorSchema, trayectoriaSchema, candidaturaSchema } from "@/lib/validations/actores";

function normalize(formData: FormData, booleanKeys: string[] = []) {
  const obj: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (booleanKeys.includes(key)) continue;
    obj[key] = value === "" ? undefined : value;
  }
  for (const key of booleanKeys) obj[key] = formData.has(key);
  return obj;
}

export async function upsertActor(
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const parsed = actorSchema.safeParse(normalize(formData, ["activo"]));
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const payload = {
    ...parsed.data,
    fecha_nacimiento: parsed.data.fecha_nacimiento || null,
    genero: parsed.data.genero || null,
    biografia: parsed.data.biografia || null,
    ...(id ? {} : { creado_por: profile.id }),
  };

  const supabase = await createClient();
  const query = id
    ? supabase.from("actores_politicos").update(payload).eq("id", id)
    : supabase.from("actores_politicos").insert(payload);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/actores");
  if (id) revalidatePath(`/actores/${id}`);
  return { success: true };
}

export async function deleteActor(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("actores_politicos").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/actores");
  return { success: true };
}

export async function upsertTrayectoria(
  actorId: string,
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const raw = normalize(formData);
  raw.actor_id = actorId;
  if (raw.partido_id === undefined) raw.partido_id = null;
  const parsed = trayectoriaSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const payload = {
    ...parsed.data,
    institucion: parsed.data.institucion || null,
    fecha_inicio: parsed.data.fecha_inicio || null,
    fecha_fin: parsed.data.fecha_fin || null,
    descripcion: parsed.data.descripcion || null,
  };

  const supabase = await createClient();
  const query = id
    ? supabase.from("trayectoria_politica").update(payload).eq("id", id)
    : supabase.from("trayectoria_politica").insert(payload);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath(`/actores/${actorId}`);
  return { success: true };
}

export async function deleteTrayectoria(
  actorId: string,
  id: string
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("trayectoria_politica").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath(`/actores/${actorId}`);
  return { success: true };
}

export async function upsertCandidatura(
  actorId: string,
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const raw = normalize(formData);
  raw.actor_id = actorId;
  for (const key of ["partido_id", "coalicion_id", "entidad_id", "municipio_id"]) {
    if (raw[key] === undefined) raw[key] = null;
  }
  const parsed = candidaturaSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const supabase = await createClient();
  const query = id
    ? supabase.from("candidaturas").update(parsed.data).eq("id", id)
    : supabase.from("candidaturas").insert(parsed.data);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath(`/actores/${actorId}`);
  return { success: true };
}

export async function deleteCandidatura(
  actorId: string,
  id: string
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("candidaturas").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath(`/actores/${actorId}`);
  return { success: true };
}
