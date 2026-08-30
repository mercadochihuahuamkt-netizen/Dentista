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
  medioSchema,
  cuentaSchema,
  metricaSchema,
  publicacionSchema,
  mencionSchema,
} from "@/lib/validations/medios";

function normalize(formData: FormData, booleanKeys: string[] = []) {
  const obj: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (booleanKeys.includes(key)) continue;
    obj[key] = value === "" ? undefined : value;
  }
  for (const key of booleanKeys) obj[key] = formData.has(key);
  return obj;
}

// Medios digitales
export async function upsertMedio(id: string | null, formData: FormData): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const raw = normalize(formData, ["activo"]);
  if (raw.entidad_id === undefined) raw.entidad_id = null;
  const parsed = medioSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const payload = { ...parsed.data, sitio_web: parsed.data.sitio_web || null };
  const supabase = await createClient();
  const query = id
    ? supabase.from("medios_digitales").update(payload).eq("id", id)
    : supabase.from("medios_digitales").insert(payload);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/medios");
  return { success: true };
}

export async function deleteMedio(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;
  const supabase = await createClient();
  const { error } = await supabase.from("medios_digitales").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/medios");
  return { success: true };
}

// Cuentas de redes sociales
export async function upsertCuenta(id: string | null, formData: FormData): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const parsed = cuentaSchema.safeParse(normalize(formData, ["verificado"]));
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const payload = {
    ...parsed.data,
    usuario_handle: parsed.data.usuario_handle || null,
    url: parsed.data.url || null,
  };
  const supabase = await createClient();
  const query = id
    ? supabase.from("redes_sociales_cuentas").update(payload).eq("id", id)
    : supabase.from("redes_sociales_cuentas").insert(payload);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/medios");
  return { success: true };
}

export async function deleteCuenta(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;
  const supabase = await createClient();
  const { error } = await supabase.from("redes_sociales_cuentas").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/medios");
  return { success: true };
}

// Métricas históricas
export async function upsertMetrica(
  cuentaId: string,
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const parsed = metricaSchema.safeParse(normalize(formData));
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const total = parsed.data.likes + parsed.data.comentarios + parsed.data.compartidos;
  const engagement_rate =
    parsed.data.seguidores > 0 ? Number((total / parsed.data.seguidores).toFixed(4)) : null;

  const payload = { ...parsed.data, cuenta_id: cuentaId, engagement_rate };
  const supabase = await createClient();
  const query = id
    ? supabase.from("metricas_digitales_historico").update(payload).eq("id", id)
    : supabase.from("metricas_digitales_historico").insert(payload);
  const { error } = await query;
  if (error) return { error: error.message };

  await supabase
    .from("redes_sociales_cuentas")
    .update({ seguidores_actual: parsed.data.seguidores })
    .eq("id", cuentaId);

  revalidatePath(`/medios/cuentas/${cuentaId}`);
  return { success: true };
}

export async function deleteMetrica(cuentaId: string, id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;
  const supabase = await createClient();
  const { error } = await supabase.from("metricas_digitales_historico").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/medios/cuentas/${cuentaId}`);
  return { success: true };
}

// Publicaciones
export async function upsertPublicacion(
  cuentaId: string,
  id: string | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const raw = normalize(formData);
  if (raw.alcance === undefined) raw.alcance = null;
  const parsed = publicacionSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const payload = {
    ...parsed.data,
    cuenta_id: cuentaId,
    contenido_resumen: parsed.data.contenido_resumen || null,
    url: parsed.data.url || null,
  };
  const supabase = await createClient();
  const query = id
    ? supabase.from("publicaciones").update(payload).eq("id", id)
    : supabase.from("publicaciones").insert(payload);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath(`/medios/cuentas/${cuentaId}`);
  return { success: true };
}

export async function deletePublicacion(cuentaId: string, id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;
  const supabase = await createClient();
  const { error } = await supabase.from("publicaciones").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/medios/cuentas/${cuentaId}`);
  return { success: true };
}

// Menciones en medios
export async function upsertMencion(id: string | null, formData: FormData): Promise<ActionResult> {
  const profile = await requireWriteProfile();
  if (!isProfile(profile)) return profile;

  const raw = normalize(formData);
  if (raw.actor_id === undefined) raw.actor_id = null;
  if (raw.partido_id === undefined) raw.partido_id = null;
  if (raw.sentimiento === undefined) raw.sentimiento = null;
  const parsed = mencionSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const payload = { ...parsed.data, url: parsed.data.url || null, resumen: parsed.data.resumen || null };
  const supabase = await createClient();
  const query = id
    ? supabase.from("menciones_medios").update(payload).eq("id", id)
    : supabase.from("menciones_medios").insert(payload);
  const { error } = await query;
  if (error) return { error: error.message };

  revalidatePath("/medios");
  return { success: true };
}

export async function deleteMencion(id: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;
  const supabase = await createClient();
  const { error } = await supabase.from("menciones_medios").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/medios");
  return { success: true };
}
