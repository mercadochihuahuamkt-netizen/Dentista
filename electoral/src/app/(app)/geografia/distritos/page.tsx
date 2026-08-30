import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { DistritosClient } from "./distritos-client";
import type { DistritoFederal, DistritoLocal, Entidad } from "@/types/models";

export const metadata = { title: "Distritos" };

type Row = (DistritoFederal | DistritoLocal) & {
  entidades: { nombre: string } | null;
};

export default async function DistritosPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const [{ data: federales }, { data: locales }, { data: entidades }] =
    await Promise.all([
      supabase
        .from("distritos_federales")
        .select("*, entidades(nombre)")
        .order("numero")
        .returns<Row[]>(),
      supabase
        .from("distritos_locales")
        .select("*, entidades(nombre)")
        .order("numero")
        .returns<Row[]>(),
      supabase.from("entidades").select("*").order("nombre").returns<Entidad[]>(),
    ]);

  const map = (rows: Row[] | null) =>
    (rows ?? []).map((r) => ({ ...r, entidad_nombre: r.entidades?.nombre ?? "—" }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Distritos</h1>
        <p className="text-sm text-muted-foreground">
          Distritos electorales federales y locales.
        </p>
      </div>
      <DistritosClient
        federales={map(federales)}
        locales={map(locales)}
        entidades={entidades ?? []}
        role={profile.role}
      />
    </div>
  );
}
