import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { ActoresClient } from "./actores-client";
import type { ActorPolitico } from "@/types/models";

export const metadata = { title: "Actores Políticos" };

export default async function ActoresPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: actores } = await supabase
    .from("actores_politicos")
    .select("*")
    .order("nombre_completo")
    .returns<ActorPolitico[]>();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Actores Políticos</h1>
        <p className="text-sm text-muted-foreground">
          Candidatos y figuras políticas con su trayectoria y candidaturas.
        </p>
      </div>
      <ActoresClient actores={actores ?? []} role={profile.role} />
    </div>
  );
}
