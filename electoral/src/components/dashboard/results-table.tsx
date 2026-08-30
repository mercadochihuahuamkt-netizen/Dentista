import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { colorForPartido } from "@/lib/chart-colors";
import type { VwResultadoPartidoEleccion } from "@/types/models";

export function ResultsTable({ data }: { data: VwResultadoPartidoEleccion[] }) {
  const total = data.reduce((acc, d) => acc + d.votos, 0);
  const sorted = [...data].sort((a, b) => b.votos - a.votos);

  if (sorted.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
        Sin resultados capturados todavía para esta elección.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Partido</TableHead>
          <TableHead className="text-right">Votos</TableHead>
          <TableHead className="text-right">% del total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((r) => (
          <TableRow key={r.partido_id}>
            <TableCell>
              <div className="flex items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: colorForPartido(r) }}
                />
                <span className="font-medium">{r.siglas}</span>
                <span className="hidden text-muted-foreground sm:inline">
                  {r.partido_nombre}
                </span>
              </div>
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {r.votos.toLocaleString("es-MX")}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {total > 0 ? ((r.votos / total) * 100).toFixed(2) : "0.00"}%
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
