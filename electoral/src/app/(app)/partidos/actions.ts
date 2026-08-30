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
import { partidoSchema, coalicionSchema } from "@/lib/validations/partidos";

function normalize(formData: FormData) {
  const obj: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (key === "activo") continue;
    obj[key] = value === "" ? undefined : value;
  }
  obj.activo = formData.has("activo");
  return obj;
}

export async function upsertPartido(
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const parsed = partidoSchema.safeParse(normalize(formData));
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const payload = {
    ...parsed.data,
    color_hex: parsed.data.color_hex || null,
    fecha_registro: parsed.data.fecha_registro || null,
  };

  const supabase = await createClient();
  const query = id
    ? supabase.from("partidos").update(payload).eq("id", id)
    : supabase.from("partidos").insert(payload);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/partidos");
  return { success: true };
}

export async function deletePartido(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("partidos").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/partidos");
  return { success: true };
}

export async function upsertCoalicion(
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const raw: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (key === "partido_ids") continue;
    raw[key] = value === "" ? undefined : value;
  }
  const parsed = coalicionSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const partidoIds = formData.getAll("partido_ids").map(String);
  if (partidoIds.length < 2) {
    return { error: "Selecciona al menos dos partidos para la coalición." };
  }

  const supabase = await createClient();

  let coalicionId = id;
  if (id) {
    const { error } = await supabase.from("coaliciones").update(parsed.data).eq("id", id);
    if (error) return { error: error.message };
    const { error: delError } = await supabase
      .from("coalicion_partidos")
      .delete()
      .eq("coalicion_id", id);
    if (delError) return { error: delError.message };
  } else {
    const { data, error } = await supabase
      .from("coaliciones")
      .insert(parsed.data)
      .select("id")
      .single();
    if (error) return { error: error.message };
    coalicionId = data.id;
  }

  const { error: insError } = await supabase
    .from("coalicion_partidos")
    .insert(partidoIds.map((partido_id) => ({ coalicion_id: coalicionId, partido_id })));
  if (insError) return { error: insError.message };

  revalidatePath("/partidos");
  return { success: true };
}

export async function deleteCoalicion(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const supabase = await createClient();
  const { error } = await supabase.from("coaliciones").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/partidos");
  return { success: true };
}
