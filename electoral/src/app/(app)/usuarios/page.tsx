import { createClient } from "@/lib/supabase/server";
import { requireProfile, requireRole } from "@/lib/auth";
import { UsuariosClient } from "./usuarios-client";
import type { Profile } from "@/types/models";

export const metadata = { title: "Usuarios y Roles" };

export default async function UsuariosPage() {
  const profile = await requireProfile();
  requireRole(profile, ["administrador"]);

  const supabase = await createClient();
  const { data: usuarios } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at")
    .returns<Profile[]>();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Usuarios y Roles</h1>
        <p className="text-sm text-muted-foreground">
          Administra el acceso al sistema: Administrador, Analista y Consulta.
        </p>
      </div>
      <UsuariosClient usuarios={usuarios ?? []} currentUserId={profile.id} />
    </div>
  );
}
