import { Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { CandidatoRanking } from "@/lib/queries/dashboard";

export function RankingList({ ranking }: { ranking: CandidatoRanking[] }) {
  if (ranking.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
        Sin candidaturas con votos registrados.
      </div>
    );
  }

  const maxVotos = Math.max(...ranking.map((r) => r.votos_obtenidos ?? 0), 1);

  return (
    <ul className="space-y-3">
      {ranking.map((r, i) => (
        <li key={r.id} className="flex items-center gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
            {i === 0 ? <Trophy className="size-3.5 text-warning" /> : i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-medium">{r.actor_nombre}</span>
              <span className="shrink-0 text-sm font-semibold tabular-nums">
                {(r.votos_obtenidos ?? 0).toLocaleString("es-MX")}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              {r.partido_siglas && (
                <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                  {r.partido_siglas}
                </Badge>
              )}
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{
                    width: `${((r.votos_obtenidos ?? 0) / maxVotos) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
