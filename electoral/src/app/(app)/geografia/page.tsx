import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { GeografiaClient } from "./geografia-client";
import type { Entidad, Municipio } from "@/types/models";

export const metadata = { title: "Geografía Electoral" };

export default async function GeografiaPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const [{ data: entidades }, { data: municipios }] = await Promise.all([
    supabase.from("entidades").select("*").order("nombre").returns<Entidad[]>(),
    supabase
      .from("municipios")
      .select("*, entidades(nombre)")
      .order("nombre")
      .returns<(Municipio & { entidades: { nombre: string } | null })[]>(),
  ]);

  const municipiosConEntidad = (municipios ?? []).map((m) => ({
    ...m,
    entidad_nombre: m.entidades?.nombre ?? "—",
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Geografía Electoral</h1>
        <p className="text-sm text-muted-foreground">
          Catálogo de entidades y municipios.
        </p>
      </div>
      <GeografiaClient
        entidades={entidades ?? []}
        municipios={municipiosConEntidad}
        role={profile.role}
      />
    </div>
  );
}
