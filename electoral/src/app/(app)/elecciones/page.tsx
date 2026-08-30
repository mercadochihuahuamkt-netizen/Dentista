import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { EleccionesClient } from "./elecciones-client";
import type { Entidad, Eleccion } from "@/types/models";

export const metadata = { title: "Elecciones" };

export default async function EleccionesPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const [{ data: elecciones }, { data: entidades }] = await Promise.all([
    supabase
      .from("elecciones")
      .select("*, entidades(nombre)")
      .order("fecha", { ascending: false })
      .returns<(Eleccion & { entidades: { nombre: string } | null })[]>(),
    supabase.from("entidades").select("*").order("nombre").returns<Entidad[]>(),
  ]);

  const eleccionesConEntidad = (elecciones ?? []).map((e) => ({
    ...e,
    entidad_nombre: e.entidades?.nombre ?? null,
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Elecciones</h1>
        <p className="text-sm text-muted-foreground">
          Procesos electorales registrados en la plataforma.
        </p>
      </div>
      <EleccionesClient
        elecciones={eleccionesConEntidad}
        entidades={entidades ?? []}
        role={profile.role}
      />
    </div>
  );
}
