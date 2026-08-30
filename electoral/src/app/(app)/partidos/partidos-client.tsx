"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Pencil } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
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
import { upsertPartido, deletePartido, upsertCoalicion, deleteCoalicion } from "./actions";
import type { Coalicion, Eleccion, Partido, UserRole } from "@/types/models";

type CoalicionRow = Coalicion & {
  eleccion_nombre: string;
  partidos: { id: string; siglas: string }[];
};

export function PartidosClient({
  partidos,
  coaliciones,
  elecciones,
  role,
}: {
  partidos: Partido[];
  coaliciones: CoalicionRow[];
  elecciones: Pick<Eleccion, "id" | "nombre" | "anio">[];
  role: UserRole;
}) {
  const canWrite = role === "administrador" || role === "analista";
  const isAdmin = role === "administrador";

  const partidoColumns: ColumnDef<Partido>[] = [
    {
      accessorKey: "siglas",
      header: "Partido",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span
            className="size-3 shrink-0 rounded-full border"
            style={{ backgroundColor: row.original.color_hex ?? "var(--muted)" }}
          />
          <span className="font-medium">{row.original.siglas}</span>
        </div>
      ),
    },
    { accessorKey: "nombre", header: "Nombre" },
    {
      accessorKey: "activo",
      header: "Estado",
      cell: ({ row }) => (
        <Badge variant={row.original.activo ? "success" : "secondary"}>
          {row.original.activo ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
  ];
  if (canWrite) {
    partidoColumns.push({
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
            title="Editar partido"
            action={upsertPartido.bind(null, row.original.id)}
          >
            <PartidoFields defaults={row.original} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deletePartido.bind(null, row.original.id)}
              itemLabel={`el partido "${row.original.siglas}"`}
            />
          )}
        </div>
      ),
    });
  }

  const coalicionColumns: ColumnDef<CoalicionRow>[] = [
    { accessorKey: "nombre", header: "Coalición" },
    { accessorKey: "eleccion_nombre", header: "Elección" },
    {
      id: "integrantes",
      header: "Integrantes",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.partidos.map((p) => (
            <Badge key={p.id} variant="outline">
              {p.siglas}
            </Badge>
          ))}
        </div>
      ),
    },
  ];
  if (canWrite) {
    coalicionColumns.push({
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
            title="Editar coalición"
            action={upsertCoalicion.bind(null, row.original.id)}
          >
            <CoalicionFields
              defaults={row.original}
              elecciones={elecciones}
              partidos={partidos}
            />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteCoalicion.bind(null, row.original.id)}
              itemLabel={`la coalición "${row.original.nombre}"`}
            />
          )}
        </div>
      ),
    });
  }

  return (
    <Tabs defaultValue="partidos">
      <TabsList>
        <TabsTrigger value="partidos">Partidos</TabsTrigger>
        <TabsTrigger value="coaliciones">Coaliciones</TabsTrigger>
      </TabsList>

      <TabsContent value="partidos" className="pt-4">
        <DataTable
          columns={partidoColumns}
          data={partidos}
          searchPlaceholder="Buscar partido..."
          emptyMessage="Sin partidos registrados."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nuevo partido
                  </Button>
                }
                title="Nuevo partido"
                action={upsertPartido.bind(null, null)}
              >
                <PartidoFields />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>

      <TabsContent value="coaliciones" className="pt-4">
        <DataTable
          columns={coalicionColumns}
          data={coaliciones}
          searchPlaceholder="Buscar coalición..."
          emptyMessage="Sin coaliciones registradas."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nueva coalición
                  </Button>
                }
                title="Nueva coalición"
                action={upsertCoalicion.bind(null, null)}
              >
                <CoalicionFields elecciones={elecciones} partidos={partidos} />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>
    </Tabs>
  );
}

function PartidoFields({ defaults }: { defaults?: Partido }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="siglas">Siglas</Label>
          <Input id="siglas" name="siglas" defaultValue={defaults?.siglas} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="color_hex">Color</Label>
          <Input
            id="color_hex"
            name="color_hex"
            type="text"
            placeholder="#2a78d6"
            defaultValue={defaults?.color_hex ?? ""}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="nombre">Nombre completo</Label>
        <Input id="nombre" name="nombre" defaultValue={defaults?.nombre} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="fecha_registro">Fecha de registro</Label>
        <Input
          id="fecha_registro"
          name="fecha_registro"
          type="date"
          defaultValue={defaults?.fecha_registro ?? ""}
        />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="activo" name="activo" defaultChecked={defaults?.activo ?? true} />
        <Label htmlFor="activo" className="font-normal">
          Partido activo
        </Label>
      </div>
    </>
  );
}

function CoalicionFields({
  defaults,
  elecciones,
  partidos,
}: {
  defaults?: CoalicionRow;
  elecciones: Pick<Eleccion, "id" | "nombre" | "anio">[];
  partidos: Partido[];
}) {
  const seleccionados = new Set(defaults?.partidos.map((p) => p.id) ?? []);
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
      <div className="space-y-1.5">
        <Label htmlFor="nombre">Nombre de la coalición</Label>
        <Input id="nombre" name="nombre" defaultValue={defaults?.nombre} required />
      </div>
      <div className="space-y-1.5">
        <Label>Partidos integrantes (mínimo 2)</Label>
        <div className="grid max-h-40 grid-cols-2 gap-2 overflow-y-auto rounded-md border p-2">
          {partidos.map((p) => (
            <label key={p.id} className="flex items-center gap-2 text-sm">
              <Checkbox
                name="partido_ids"
                value={p.id}
                defaultChecked={seleccionados.has(p.id)}
              />
              {p.siglas}
            </label>
          ))}
        </div>
      </div>
    </>
  );
}
