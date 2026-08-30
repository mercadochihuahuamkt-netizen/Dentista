import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/types/models";

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (data as Profile) ?? null;
}

/** Obliga a que exista sesión activa; redirige a /login si no. */
export async function requireProfile(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (!profile.is_active) redirect("/login?error=inactivo");
  return profile;
}

/** Obliga a que el perfil tenga alguno de los roles indicados. */
export function requireRole(profile: Profile, roles: UserRole[]) {
  if (!roles.includes(profile.role)) redirect("/");
}

export function canWrite(profile: Pick<Profile, "role">) {
  return profile.role === "administrador" || profile.role === "analista";
}

export function isAdmin(profile: Pick<Profile, "role">) {
  return profile.role === "administrador";
}
