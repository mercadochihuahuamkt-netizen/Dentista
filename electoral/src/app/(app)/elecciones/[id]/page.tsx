import { notFound } from "next/navigation";
import { Percent, Target, Trophy, Vote } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { EleccionDetailClient } from "./eleccion-detail-client";
import type {
  CasillaTotales,
  Eleccion,
  Partido,
  ResultadoCasilla,
  VwAvanceCapturaEleccion,
  VwMargenVictoriaEleccion,
  VwTotalesEleccion,
} from "@/types/models";

export default async function EleccionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: eleccion } = await supabase
    .from("elecciones")
    .select("*")
    .eq("id", id)
    .maybeSingle<Eleccion>();

  if (!eleccion) notFound();

  type ResultadoRow = ResultadoCasilla & {
    casillas: { numero: string; secciones: { clave_seccion: string } | null } | null;
    partidos: { siglas: string } | null;
    candidaturas: { actores_politicos: { nombre_completo: string } | null } | null;
  };
  type TotalesRow = CasillaTotales & {
    casillas: { numero: string; secciones: { clave_seccion: string } | null } | null;
  };

  const [
    { data: resultados },
    { data: totales },
    { data: casillas },
    { data: partidos },
    { data: candidaturas },
    { data: totalesEleccion },
    { data: margen },
    { data: avance },
  ] = await Promise.all([
    supabase
      .from("resultados_casilla")
      .select(
        "*, casillas(numero, secciones(clave_seccion)), partidos(siglas), candidaturas(actores_politicos(nombre_completo))"
      )
      .eq("eleccion_id", id)
      .returns<ResultadoRow[]>(),
    supabase
      .from("casilla_totales")
      .select("*, casillas(numero, secciones(clave_seccion))")
      .eq("eleccion_id", id)
      .returns<TotalesRow[]>(),
    supabase
      .from("casillas")
      .select("id, numero, secciones(clave_seccion)")
      .order("numero")
      .returns<{ id: string; numero: string; secciones: { clave_seccion: string } | null }[]>(),
    supabase.from("partidos").select("*").order("siglas").returns<Partido[]>(),
    supabase
      .from("candidaturas")
      .select("id, cargo_disputado, actores_politicos(nombre_completo)")
      .eq("eleccion_id", id)
      .returns<
        { id: string; cargo_disputado: string; actores_politicos: { nombre_completo: string } | null }[]
      >(),
    supabase
      .from("vw_totales_eleccion")
      .select("*")
      .eq("eleccion_id", id)
      .maybeSingle<VwTotalesEleccion>(),
    supabase
      .from("vw_margen_victoria_eleccion")
      .select("*")
      .eq("eleccion_id", id)
      .maybeSingle<VwMargenVictoriaEleccion>(),
    supabase
      .from("vw_avance_captura_eleccion")
      .select("*")
      .eq("eleccion_id", id)
      .maybeSingle<VwAvanceCapturaEleccion>(),
  ]);

  const casillaLabel = (c: {
    numero: string;
    secciones: { clave_seccion: string } | null;
  }) => `Sección ${c.secciones?.clave_seccion ?? "?"} · Casilla ${c.numero}`;

  const resultadosRows = (resultados ?? []).map((r) => ({
    ...r,
    casilla_label: r.casillas ? casillaLabel(r.casillas) : "—",
    partido_siglas: r.partidos?.siglas ?? null,
    actor_nombre: r.candidaturas?.actores_politicos?.nombre_completo ?? null,
  }));

  const totalesRows = (totales ?? []).map((t) => ({
    ...t,
    casilla_label: t.casillas ? casillaLabel(t.casillas) : "—",
  }));

  const casillaOptions = (casillas ?? []).map((c) => ({
    id: c.id,
    label: casillaLabel(c),
  }));

  const candidaturaOptions = (candidaturas ?? []).map((c) => ({
    id: c.id,
    label: `${c.actores_politicos?.nombre_completo ?? "—"} (${c.cargo_disputado})`,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">{eleccion.nombre}</h1>
        <p className="text-sm text-muted-foreground">
          {eleccion.anio} · {eleccion.tipo.replace(/_/g, " ")}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KpiCard
          label="Participación"
          value={
            totalesEleccion?.participacion != null
              ? `${(totalesEleccion.participacion * 100).toFixed(1)}%`
              : "—"
          }
          icon={Percent}
        />
        <KpiCard
          label="Votos totales"
          value={(totalesEleccion?.votos_totales ?? 0).toLocaleString("es-MX")}
          icon={Vote}
        />
        <KpiCard
          label="Margen de victoria"
          value={
            margen?.margen_victoria_pct != null
              ? `${margen.margen_victoria_pct.toFixed(1)} pts`
              : "—"
          }
          icon={Trophy}
        />
        <KpiCard
          label="Avance de captura"
          value={avance?.avance_pct != null ? `${avance.avance_pct.toFixed(0)}%` : "—"}
          hint={avance ? `${avance.casillas_capturadas}/${avance.casillas_esperadas} casillas` : undefined}
          icon={Target}
        />
      </div>

      <EleccionDetailClient
        eleccionId={id}
        resultados={resultadosRows}
        totales={totalesRows}
        casillas={casillaOptions}
        partidos={partidos ?? []}
        candidaturas={candidaturaOptions}
        role={profile.role}
      />
    </div>
  );
}
