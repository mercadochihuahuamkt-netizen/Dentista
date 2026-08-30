// Paleta categórica validada (dataviz skill): orden fijo, nunca ciclar antes
// de 8 series. El color se asigna por identidad (partido), no por su
// posición/ranking, para que no cambie de color al reordenar por votos.
export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Color estable por partido: usa su color_hex si existe, si no deriva uno
 * determinístico de la paleta a partir de sus siglas. */
export function colorForPartido(partido: {
  siglas: string;
  color_hex?: string | null;
}): string {
  if (partido.color_hex) return partido.color_hex;
  return CHART_COLORS[hashString(partido.siglas) % CHART_COLORS.length];
}
