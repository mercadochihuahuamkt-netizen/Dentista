import "server-only";
import { createClient } from "@/lib/supabase/server";
import type {
  VwAvanceCapturaEleccion,
  VwMargenVictoriaEleccion,
  VwNepEleccion,
  VwResultadoPartidoEleccion,
  VwTotalesEleccion,
} from "@/types/models";

export interface EleccionOption {
  id: string;
  nombre: string;
  anio: number;
  fecha: string;
}

export interface CandidatoRanking {
  id: string;
  votos_obtenidos: number | null;
  posicion_final: number | null;
  gano: boolean | null;
  actor_nombre: string;
  partido_siglas: string | null;
  partido_color: string | null;
}

export interface ParticipationPoint {
  anio: number;
  nombre: string;
  participacion: number | null;
}

export interface DashboardData {
  elecciones: EleccionOption[];
  selectedEleccion: EleccionOption | null;
  resultadosPartido: VwResultadoPartidoEleccion[];
  totales: VwTotalesEleccion | null;
  nep: VwNepEleccion | null;
  margen: VwMargenVictoriaEleccion | null;
  avance: VwAvanceCapturaEleccion | null;
  ranking: CandidatoRanking[];
  participationTrend: ParticipationPoint[];
  totalMenciones30d: number;
}

export async function getDashboardData(
  eleccionIdParam?: string
): Promise<DashboardData> {
  const supabase = await createClient();

  const { data: elecciones } = await supabase
    .from("elecciones")
    .select("id,nombre,anio,fecha")
    .order("fecha", { ascending: false })
    .returns<EleccionOption[]>();

  const eleccionesList = elecciones ?? [];

  if (eleccionesList.length === 0) {
    return {
      elecciones: [],
      selectedEleccion: null,
      resultadosPartido: [],
      totales: null,
      nep: null,
      margen: null,
      avance: null,
      ranking: [],
      participationTrend: [],
      totalMenciones30d: 0,
    };
  }

  const selectedEleccion =
    eleccionesList.find((e) => e.id === eleccionIdParam) ?? eleccionesList[0];
  const eleccionId = selectedEleccion.id;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    resultadosRes,
    totalesRes,
    nepRes,
    margenRes,
    avanceRes,
    rankingRes,
    todasParticipacionesRes,
    mencionesRes,
  ] = await Promise.all([
    supabase
      .from("vw_resultados_partido_eleccion")
      .select("*")
      .eq("eleccion_id", eleccionId)
      .returns<VwResultadoPartidoEleccion[]>(),
    supabase
      .from("vw_totales_eleccion")
      .select("*")
      .eq("eleccion_id", eleccionId)
      .maybeSingle<VwTotalesEleccion>(),
    supabase
      .from("vw_nep_eleccion")
      .select("*")
      .eq("eleccion_id", eleccionId)
      .maybeSingle<VwNepEleccion>(),
    supabase
      .from("vw_margen_victoria_eleccion")
      .select("*")
      .eq("eleccion_id", eleccionId)
      .maybeSingle<VwMargenVictoriaEleccion>(),
    supabase
      .from("vw_avance_captura_eleccion")
      .select("*")
      .eq("eleccion_id", eleccionId)
      .maybeSingle<VwAvanceCapturaEleccion>(),
    supabase
      .from("candidaturas")
      .select(
        "id,votos_obtenidos,posicion_final,gano,actores_politicos(nombre_completo),partidos(siglas,color_hex)"
      )
      .eq("eleccion_id", eleccionId)
      .not("votos_obtenidos", "is", null)
      .order("votos_obtenidos", { ascending: false })
      .limit(5),
    supabase
      .from("vw_totales_eleccion")
      .select("*")
      .in(
        "eleccion_id",
        eleccionesList.map((e) => e.id)
      )
      .returns<VwTotalesEleccion[]>(),
    supabase
      .from("menciones_medios")
      .select("id", { count: "exact", head: true })
      .gte("fecha", thirtyDaysAgo.toISOString()),
  ]);

  const participacionPorEleccion = new Map(
    (todasParticipacionesRes.data ?? []).map((t) => [t.eleccion_id, t.participacion])
  );

  const participationTrend: ParticipationPoint[] = [...eleccionesList]
    .sort((a, b) => a.anio - b.anio)
    .map((e) => ({
      anio: e.anio,
      nombre: e.nombre,
      participacion: participacionPorEleccion.get(e.id) ?? null,
    }));

  type RankingRow = {
    id: string;
    votos_obtenidos: number | null;
    posicion_final: number | null;
    gano: boolean | null;
    actores_politicos: { nombre_completo: string } | null;
    partidos: { siglas: string; color_hex: string | null } | null;
  };

  const ranking: CandidatoRanking[] = ((rankingRes.data as RankingRow[] | null) ?? []).map(
    (row) => ({
      id: row.id,
      votos_obtenidos: row.votos_obtenidos,
      posicion_final: row.posicion_final,
      gano: row.gano,
      actor_nombre: row.actores_politicos?.nombre_completo ?? "—",
      partido_siglas: row.partidos?.siglas ?? null,
      partido_color: row.partidos?.color_hex ?? null,
    })
  );

  return {
    elecciones: eleccionesList,
    selectedEleccion,
    resultadosPartido: resultadosRes.data ?? [],
    totales: totalesRes.data ?? null,
    nep: nepRes.data ?? null,
    margen: margenRes.data ?? null,
    avance: avanceRes.data ?? null,
    ranking,
    participationTrend,
    totalMenciones30d: mencionesRes.count ?? 0,
  };
}
