"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Pencil, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/data-table/data-table";
import { EntityDialog } from "@/components/data-table/entity-dialog";
import { ConfirmDeleteButton } from "@/components/data-table/confirm-delete-button";
import {
  upsertTrayectoria,
  deleteTrayectoria,
  upsertCandidatura,
  deleteCandidatura,
} from "../actions";
import type { Candidatura, Eleccion, Partido, TrayectoriaPolitica, UserRole } from "@/types/models";

type CandidaturaRow = Candidatura & { eleccion_nombre: string; partido_siglas: string | null };

export function ActorDetailClient({
  actorId,
  trayectoria,
  candidaturas,
  partidos,
  elecciones,
  role,
}: {
  actorId: string;
  trayectoria: TrayectoriaPolitica[];
  candidaturas: CandidaturaRow[];
  partidos: Partido[];
  elecciones: Pick<Eleccion, "id" | "nombre" | "anio">[];
  role: UserRole;
}) {
  const canWrite = role === "administrador" || role === "analista";
  const isAdmin = role === "administrador";

  const candidaturaColumns: ColumnDef<CandidaturaRow>[] = [
    { accessorKey: "eleccion_nombre", header: "Elección" },
    { accessorKey: "cargo_disputado", header: "Cargo" },
    {
      accessorKey: "partido_siglas",
      header: "Partido",
      cell: ({ row }) => row.original.partido_siglas ?? "—",
    },
    {
      accessorKey: "votos_obtenidos",
      header: "Votos",
      cell: ({ row }) => row.original.votos_obtenidos?.toLocaleString("es-MX") ?? "—",
    },
    {
      accessorKey: "gano",
      header: "Resultado",
      cell: ({ row }) => {
        if (row.original.gano === null) return <Badge variant="secondary">Pendiente</Badge>;
        return row.original.gano ? (
          <Badge variant="success">Ganó</Badge>
        ) : (
          <Badge variant="outline">Perdió</Badge>
        );
      },
    },
  ];
  if (canWrite) {
    candidaturaColumns.push({
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <EntityDialog
            trigger={
              <Button variant="ghost" size="icon">
                <Pencil className="size-4" />
              </Button>
            }
            title="Editar candidatura"
            action={upsertCandidatura.bind(null, actorId, row.original.id)}
          >
            <CandidaturaFields defaults={row.original} partidos={partidos} elecciones={elecciones} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteCandidatura.bind(null, actorId, row.original.id)}
              itemLabel="esta candidatura"
            />
          )}
        </div>
      ),
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="text-sm font-semibold">Trayectoria política</h2>
          {canWrite && (
            <EntityDialog
              trigger={
                <Button size="sm" variant="outline">
                  <Plus /> Agregar
                </Button>
              }
              title="Nuevo cargo en trayectoria"
              action={upsertTrayectoria.bind(null, actorId, null)}
            >
              <TrayectoriaFields partidos={partidos} />
            </EntityDialog>
          )}
        </div>
        <div className="p-4">
          {trayectoria.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin trayectoria registrada.</p>
          ) : (
            <ol className="space-y-4 border-l pl-4">
              {trayectoria.map((t) => (
                <li key={t.id} className="relative">
                  <span className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-primary" />
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-medium">
                        <Briefcase className="size-3.5 text-muted-foreground" />
                        {t.cargo}
                        {t.institucion && (
                          <span className="font-normal text-muted-foreground">
                            · {t.institucion}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t.fecha_inicio ?? "?"} — {t.fecha_fin ?? "actual"}
                      </p>
                      {t.descripcion && (
                        <p className="mt-1 text-sm text-muted-foreground">{t.descripcion}</p>
                      )}
                    </div>
                    {canWrite && (
                      <div className="flex shrink-0 gap-1">
                        <EntityDialog
                          trigger={
                            <Button variant="ghost" size="icon">
                              <Pencil className="size-4" />
                            </Button>
                          }
                          title="Editar cargo"
                          action={upsertTrayectoria.bind(null, actorId, t.id)}
                        >
                          <TrayectoriaFields defaults={t} partidos={partidos} />
                        </EntityDialog>
                        {isAdmin && (
                          <ConfirmDeleteButton
                            action={deleteTrayectoria.bind(null, actorId, t.id)}
                            itemLabel={`el cargo "${t.cargo}"`}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Candidaturas</h2>
          {canWrite && (
            <EntityDialog
              trigger={
                <Button size="sm" variant="outline">
                  <Plus /> Nueva candidatura
                </Button>
              }
              title="Nueva candidatura"
              action={upsertCandidatura.bind(null, actorId, null)}
            >
              <CandidaturaFields partidos={partidos} elecciones={elecciones} />
            </EntityDialog>
          )}
        </div>
        <DataTable
          columns={candidaturaColumns}
          data={candidaturas}
          searchPlaceholder="Buscar por elección o cargo..."
          emptyMessage="Sin candidaturas registradas."
        />
      </div>
    </div>
  );
}

function TrayectoriaFields({
  defaults,
  partidos,
}: {
  defaults?: TrayectoriaPolitica;
  partidos: Partido[];
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="cargo">Cargo</Label>
        <Input id="cargo" name="cargo" defaultValue={defaults?.cargo} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="institucion">Institución</Label>
          <Input id="institucion" name="institucion" defaultValue={defaults?.institucion ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="partido_id">Partido</Label>
          <Select name="partido_id" defaultValue={defaults?.partido_id ?? undefined}>
            <SelectTrigger id="partido_id" className="w-full">
              <SelectValue placeholder="Opcional" />
            </SelectTrigger>
            <SelectContent>
              {partidos.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.siglas}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="fecha_inicio">Fecha inicio</Label>
          <Input
            id="fecha_inicio"
            name="fecha_inicio"
            type="date"
            defaultValue={defaults?.fecha_inicio ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fecha_fin">Fecha fin</Label>
          <Input id="fecha_fin" name="fecha_fin" type="date" defaultValue={defaults?.fecha_fin ?? ""} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="descripcion">Descripción</Label>
        <Textarea id="descripcion" name="descripcion" rows={3} defaultValue={defaults?.descripcion ?? ""} />
      </div>
    </>
  );
}

function CandidaturaFields({
  defaults,
  partidos,
  elecciones,
}: {
  defaults?: Candidatura;
  partidos: Partido[];
  elecciones: Pick<Eleccion, "id" | "nombre" | "anio">[];
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="eleccion_id">Elección</Label>
        <Select name="eleccion_id" defaultValue={defaults?.eleccion_id}>
          <SelectTrigger id="eleccion_id" className="w-full">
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
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="cargo_disputado">Cargo disputado</Label>
          <Input
            id="cargo_disputado"
            name="cargo_disputado"
            defaultValue={defaults?.cargo_disputado}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="partido_id">Partido</Label>
          <Select name="partido_id" defaultValue={defaults?.partido_id ?? undefined}>
            <SelectTrigger id="partido_id" className="w-full">
              <SelectValue placeholder="Opcional" />
            </SelectTrigger>
            <SelectContent>
              {partidos.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.siglas}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="ambito">Ámbito</Label>
          <Select name="ambito" defaultValue={defaults?.ambito ?? "municipal"}>
            <SelectTrigger id="ambito" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="federal">Federal</SelectItem>
              <SelectItem value="estatal">Estatal</SelectItem>
              <SelectItem value="municipal">Municipal</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="propietario_suplente">Tipo</Label>
          <Select
            name="propietario_suplente"
            defaultValue={defaults?.propietario_suplente ?? "propietario"}
          >
            <SelectTrigger id="propietario_suplente" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="propietario">Propietario</SelectItem>
              <SelectItem value="suplente">Suplente</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </>
  );
}
