import { createClient } from "@/lib/supabase/server";
import { requireProfile, requireRole } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImportarClient } from "./importar-client";
import { HistorialTable } from "./historial-table";
import type { Entidad, Eleccion, Importacion } from "@/types/models";

export const metadata = { title: "Importar Datos" };

type ImportacionRow = Importacion & { profiles: { full_name: string | null } | null };

export default async function ImportarPage() {
  const profile = await requireProfile();
  requireRole(profile, ["administrador", "analista"]);

  const supabase = await createClient();
  const [{ data: entidades }, { data: elecciones }, { data: importaciones }] = await Promise.all([
    supabase.from("entidades").select("*").order("nombre").returns<Entidad[]>(),
    supabase
      .from("elecciones")
      .select("id,nombre,anio")
      .order("fecha", { ascending: false })
      .returns<Pick<Eleccion, "id" | "nombre" | "anio">[]>(),
    supabase
      .from("importaciones")
      .select("*, profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(50)
      .returns<ImportacionRow[]>(),
  ]);

  const importacionesConUsuario = (importaciones ?? []).map((i) => ({
    ...i,
    usuario_nombre: i.profiles?.full_name ?? "—",
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Importar Datos</h1>
        <p className="text-sm text-muted-foreground">
          Carga masiva de resultados, lista nominal y catálogos geográficos vía Excel/CSV.
        </p>
      </div>

      <ImportarClient entidades={entidades ?? []} elecciones={elecciones ?? []} />

      <Card>
        <CardHeader>
          <CardTitle>Historial de importaciones</CardTitle>
        </CardHeader>
        <CardContent>
          <HistorialTable importaciones={importacionesConUsuario} />
        </CardContent>
      </Card>
    </div>
  );
}
