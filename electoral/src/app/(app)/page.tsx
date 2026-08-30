import Link from "next/link";
import {
  Users2,
  Vote,
  Percent,
  Trophy,
  Target,
  Newspaper,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { DashboardFilters } from "@/components/dashboard/dashboard-filters";
import { PartyBarChart } from "@/components/dashboard/charts/party-bar-chart";
import { VotesDonutChart } from "@/components/dashboard/charts/votes-donut-chart";
import { ParticipationTrendChart } from "@/components/dashboard/charts/participation-trend-chart";
import { RankingList } from "@/components/dashboard/ranking-list";
import { ResultsTable } from "@/components/dashboard/results-table";
import { getDashboardData } from "@/lib/queries/dashboard";
import { colorForPartido } from "@/lib/chart-colors";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ eleccionId?: string }>;
}) {
  const { eleccionId } = await searchParams;
  const data = await getDashboardData(eleccionId);

  if (!data.selectedEleccion) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <BarChart3 className="size-6 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold">Aún no hay elecciones registradas</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Crea tu primer proceso electoral para empezar a capturar resultados y
          ver las métricas del dashboard.
        </p>
        <Button asChild>
          <Link href="/elecciones">Ir a Elecciones</Link>
        </Button>
      </div>
    );
  }

  const { totales, nep, margen, avance, resultadosPartido, ranking } = data;

  const winner = margen?.votos_primero ?? 0;
  const nulos = totales?.votos_nulos ?? 0;
  const noRegistrados = totales?.votos_no_registrados ?? 0;
  const totalVotos = totales?.votos_totales ?? 0;
  const resto = Math.max(totalVotos - winner - nulos - noRegistrados, 0);
  const winnerPartido = [...resultadosPartido].sort((a, b) => b.votos - a.votos)[0];

  const donutSlices = [
    winnerPartido && {
      label: winnerPartido.siglas,
      value: winner,
      color: colorForPartido(winnerPartido),
    },
    { label: "Resto de partidos", value: resto, color: "var(--muted-foreground)" },
    { label: "Nulos", value: nulos, color: "var(--chart-axis)" },
  ].filter(Boolean) as { label: string; value: number; color: string }[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            {data.selectedEleccion.nombre} · {data.selectedEleccion.anio}
          </p>
        </div>
        <DashboardFilters
          elecciones={data.elecciones}
          selectedId={data.selectedEleccion.id}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          label="Participación"
          value={
            totales?.participacion != null
              ? `${(totales.participacion * 100).toFixed(1)}%`
              : "—"
          }
          hint={
            totales
              ? `${(totales.votos_totales ?? 0).toLocaleString("es-MX")} votos`
              : undefined
          }
          icon={Percent}
        />
        <KpiCard
          label="Votos totales"
          value={(totales?.votos_totales ?? 0).toLocaleString("es-MX")}
          icon={Vote}
        />
        <KpiCard
          label="Núm. efectivo de partidos"
          value={nep?.nep != null ? nep.nep.toFixed(2) : "—"}
          icon={Users2}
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
          hint={
            avance
              ? `${avance.casillas_capturadas}/${avance.casillas_esperadas} casillas`
              : undefined
          }
          icon={Target}
        />
        <KpiCard
          label="Menciones en medios"
          value={data.totalMenciones30d.toLocaleString("es-MX")}
          hint="Últimos 30 días"
          icon={Newspaper}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Votación por partido</CardTitle>
          </CardHeader>
          <CardContent>
            <PartyBarChart data={resultadosPartido} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Composición de la votación</CardTitle>
          </CardHeader>
          <CardContent>
            <VotesDonutChart slices={donutSlices} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Tendencia histórica de participación</CardTitle>
          </CardHeader>
          <CardContent>
            <ParticipationTrendChart data={data.participationTrend} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ranking de candidatos</CardTitle>
          </CardHeader>
          <CardContent>
            <RankingList ranking={ranking} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resultados detallados por partido</CardTitle>
        </CardHeader>
        <CardContent>
          <ResultsTable data={resultadosPartido} />
        </CardContent>
      </Card>
    </div>
  );
}
