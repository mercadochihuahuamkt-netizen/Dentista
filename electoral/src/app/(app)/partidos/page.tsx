import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { PartidosClient } from "./partidos-client";
import type { Coalicion, Eleccion, Partido } from "@/types/models";

export const metadata = { title: "Partidos y Coaliciones" };

type CoalicionRow = Coalicion & {
  elecciones: { nombre: string } | null;
  coalicion_partidos: { partidos: { id: string; siglas: string } }[];
};

export default async function PartidosPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const [{ data: partidos }, { data: coaliciones }, { data: elecciones }] =
    await Promise.all([
      supabase.from("partidos").select("*").order("siglas").returns<Partido[]>(),
      supabase
        .from("coaliciones")
        .select("*, elecciones(nombre), coalicion_partidos(partidos(id,siglas))")
        .order("nombre")
        .returns<CoalicionRow[]>(),
      supabase
        .from("elecciones")
        .select("id,nombre,anio")
        .order("fecha", { ascending: false })
        .returns<Pick<Eleccion, "id" | "nombre" | "anio">[]>(),
    ]);

  const coalicionesConPartidos = (coaliciones ?? []).map((c) => ({
    ...c,
    eleccion_nombre: c.elecciones?.nombre ?? "—",
    partidos: c.coalicion_partidos.map((cp) => cp.partidos),
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Partidos y Coaliciones</h1>
        <p className="text-sm text-muted-foreground">
          Catálogo de partidos políticos y sus coaliciones por elección.
        </p>
      </div>
      <PartidosClient
        partidos={partidos ?? []}
        coaliciones={coalicionesConPartidos}
        elecciones={elecciones ?? []}
        role={profile.role}
      />
    </div>
  );
}
