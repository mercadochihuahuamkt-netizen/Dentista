"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function DashboardFilters({
  elecciones,
  selectedId,
}: {
  elecciones: { id: string; nombre: string; anio: number }[];
  selectedId: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("eleccionId", value);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={selectedId ?? undefined} onValueChange={handleChange}>
        <SelectTrigger className="w-full sm:w-72">
          <SelectValue placeholder="Selecciona una elección" />
        </SelectTrigger>
        <SelectContent>
          {elecciones.map((e) => (
            <SelectItem key={e.id} value={e.id}>
              {e.nombre} ({e.anio})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
