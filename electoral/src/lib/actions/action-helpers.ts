import "server-only";
import { getCurrentProfile, canWrite, isAdmin } from "@/lib/auth";
import type { Profile } from "@/types/models";

export type ActionResult = { error?: string; success?: boolean };

export async function requireWriteProfile(): Promise<Profile | { error: string }> {
  const profile = await getCurrentProfile();
  if (!profile || !profile.is_active) return { error: "No autenticado." };
  if (!canWrite(profile)) {
    return { error: "No tienes permisos para realizar esta acción." };
  }
  return profile;
}

export async function requireAdminProfile(): Promise<Profile | { error: string }> {
  const profile = await getCurrentProfile();
  if (!profile || !profile.is_active) return { error: "No autenticado." };
  if (!isAdmin(profile)) {
    return { error: "Solo un administrador puede realizar esta acción." };
  }
  return profile;
}

export function isProfile(value: Profile | { error: string }): value is Profile {
  return !("error" in value);
}

export function formatZodError(error: {
  issues: { message: string }[];
}): string {
  return error.issues.map((i) => i.message).join(" · ");
}
