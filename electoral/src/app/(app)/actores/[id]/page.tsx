import { notFound } from "next/navigation";
import { Newspaper, Pencil, Share2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EntityDialog } from "@/components/data-table/entity-dialog";
import { ActorFields } from "../actores-client";
import { upsertActor } from "../actions";
import { ActorDetailClient } from "./actor-detail-client";
import type {
  ActorPolitico,
  Candidatura,
  Eleccion,
  MencionMedio,
  Partido,
  RedSocialCuenta,
  TrayectoriaPolitica,
} from "@/types/models";

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

const PLATAFORMA_LABEL: Record<string, string> = {
  facebook: "Facebook",
  x: "X",
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
};

export default async function ActorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: actor } = await supabase
    .from("actores_politicos")
    .select("*")
    .eq("id", id)
    .maybeSingle<ActorPolitico>();

  if (!actor) notFound();

  type CandidaturaRow = Candidatura & { elecciones: { nombre: string; anio: number } | null; partidos: { siglas: string } | null };

  const [
    { data: trayectoria },
    { data: candidaturasRaw },
    { data: partidos },
    { data: elecciones },
    { data: redes },
    { data: menciones },
  ] = await Promise.all([
    supabase
      .from("trayectoria_politica")
      .select("*")
      .eq("actor_id", id)
      .order("fecha_inicio", { ascending: false })
      .returns<TrayectoriaPolitica[]>(),
    supabase
      .from("candidaturas")
      .select("*, elecciones(nombre, anio), partidos(siglas)")
      .eq("actor_id", id)
      .order("created_at", { ascending: false })
      .returns<CandidaturaRow[]>(),
    supabase.from("partidos").select("*").order("siglas").returns<Partido[]>(),
    supabase
      .from("elecciones")
      .select("id,nombre,anio")
      .order("fecha", { ascending: false })
      .returns<Pick<Eleccion, "id" | "nombre" | "anio">[]>(),
    supabase
      .from("redes_sociales_cuentas")
      .select("*")
      .eq("propietario_tipo", "actor")
      .eq("propietario_id", id)
      .returns<RedSocialCuenta[]>(),
    supabase
      .from("menciones_medios")
      .select("*")
      .eq("actor_id", id)
      .order("fecha", { ascending: false })
      .limit(5)
      .returns<MencionMedio[]>(),
  ]);

  const candidaturas = (candidaturasRaw ?? []).map((c) => ({
    ...c,
    eleccion_nombre: c.elecciones ? `${c.elecciones.nombre} (${c.elecciones.anio})` : "—",
    partido_siglas: c.partidos?.siglas ?? null,
  }));

  const canWrite = profile.role === "administrador" || profile.role === "analista";
  const totalCandidaturas = candidaturas.length;
  const candidaturasGanadas = candidaturas.filter((c) => c.gano).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            <AvatarFallback className="text-lg">
              {initials(actor.nombre_completo)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-xl font-semibold">{actor.nombre_completo}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Badge variant={actor.activo ? "success" : "secondary"}>
                {actor.activo ? "Activo" : "Inactivo"}
              </Badge>
              <span>
                {totalCandidaturas} candidatura(s) · {candidaturasGanadas} ganada(s)
              </span>
            </div>
          </div>
        </div>
        {canWrite && (
          <EntityDialog
            trigger={
              <Button variant="outline" size="sm">
                <Pencil /> Editar datos
              </Button>
            }
            title="Editar actor político"
            action={upsertActor.bind(null, actor.id)}
          >
            <ActorFields defaults={actor} />
          </EntityDialog>
        )}
      </div>

      {actor.biografia && (
        <Card>
          <CardContent className="pt-5 text-sm text-muted-foreground">
            {actor.biografia}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActorDetailClient
            actorId={actor.id}
            trayectoria={trayectoria ?? []}
            candidaturas={candidaturas}
            partidos={partidos ?? []}
            elecciones={elecciones ?? []}
            role={profile.role}
          />
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                <Share2 className="size-4" /> Redes sociales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {(redes ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin cuentas registradas.</p>
              ) : (
                redes!.map((r) => (
                  <div key={r.id} className="flex items-center justify-between text-sm">
                    <span>{PLATAFORMA_LABEL[r.plataforma] ?? r.plataforma}</span>
                    <span className="font-medium tabular-nums">
                      {r.seguidores_actual.toLocaleString("es-MX")}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                <Newspaper className="size-4" /> Menciones recientes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(menciones ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin menciones registradas.</p>
              ) : (
                menciones!.map((m) => (
                  <div key={m.id} className="space-y-0.5 text-sm">
                    <p className="line-clamp-2 font-medium">{m.titulo}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(m.fecha).toLocaleDateString("es-MX")}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
