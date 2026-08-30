"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  requireAdminProfile,
  isProfile,
  formatZodError,
  type ActionResult,
} from "@/lib/actions/action-helpers";
import { inviteUserSchema, updateUserSchema } from "@/lib/validations/usuarios";

export async function inviteUser(formData: FormData): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const raw = Object.fromEntries(formData.entries());
  const parsed = inviteUserSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.inviteUserByEmail(parsed.data.email, {
    data: { full_name: parsed.data.full_name },
  });
  if (error) return { error: error.message };

  // El usuario se crea con rol "consulta" por defecto (ver trigger
  // handle_new_user); si se invitó con un rol distinto, lo actualizamos.
  if (parsed.data.role !== "consulta") {
    const { data: users } = await admin.auth.admin.listUsers();
    const newUser = users.users.find((u) => u.email === parsed.data.email);
    if (newUser) {
      const supabase = await createClient();
      await supabase
        .from("profiles")
        .update({ role: parsed.data.role })
        .eq("id", newUser.id);
    }
  }

  revalidatePath("/usuarios");
  return { success: true };
}

export async function updateUser(
  userId: string,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  const raw = Object.fromEntries(formData.entries());
  raw.is_active = String(formData.has("is_active"));
  const parsed = updateUserSchema.safeParse(raw);
  if (!parsed.success) return { error: formatZodError(parsed.error) };

  if (userId === profile.id && !parsed.data.is_active) {
    return { error: "No puedes desactivar tu propia cuenta." };
  }
  if (userId === profile.id && parsed.data.role !== "administrador") {
    return { error: "No puedes quitarte tu propio rol de Administrador." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", userId);
  if (error) return { error: error.message };

  revalidatePath("/usuarios");
  return { success: true };
}

export async function deleteUser(userId: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  if (!isProfile(profile)) return profile;

  if (userId === profile.id) {
    return { error: "No puedes eliminar tu propia cuenta." };
  }

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) return { error: error.message };

  revalidatePath("/usuarios");
  return { success: true };
}
