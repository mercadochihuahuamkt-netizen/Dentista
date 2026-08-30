"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { colorForPartido } from "@/lib/chart-colors";

interface Datum {
  siglas: string;
  partido_nombre: string;
  votos: number;
  color_hex: string | null;
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: Datum }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-popover-foreground">{d.partido_nombre}</p>
      <p className="tabular-nums text-muted-foreground">
        {d.votos.toLocaleString("es-MX")} votos
      </p>
    </div>
  );
}

export function PartyBarChart({ data }: { data: Datum[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        Sin resultados capturados todavía para esta elección.
      </div>
    );
  }

  const sorted = [...data].sort((a, b) => b.votos - a.votos);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={sorted} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
        <XAxis
          dataKey="siglas"
          tickLine={false}
          axisLine={{ stroke: "var(--chart-axis)" }}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          width={44}
        />
        <Tooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltip />} />
        <Bar dataKey="votos" radius={[4, 4, 0, 0]} maxBarSize={56}>
          {sorted.map((d) => (
            <Cell key={d.siglas} fill={colorForPartido(d)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
