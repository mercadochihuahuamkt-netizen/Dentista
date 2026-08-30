"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Pencil } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { upsertDistrito, deleteDistrito } from "../actions";
import type { DistritoFederal, DistritoLocal, Entidad, UserRole } from "@/types/models";

type DistritoRow = (DistritoFederal | DistritoLocal) & { entidad_nombre: string };

export function DistritosClient({
  federales,
  locales,
  entidades,
  role,
}: {
  federales: DistritoRow[];
  locales: DistritoRow[];
  entidades: Entidad[];
  role: UserRole;
}) {
  const canWrite = role === "administrador" || role === "analista";
  const isAdmin = role === "administrador";

  function buildColumns(ambito: "federal" | "local"): ColumnDef<DistritoRow>[] {
    const cols: ColumnDef<DistritoRow>[] = [
      { accessorKey: "numero", header: "Número" },
      { accessorKey: "cabecera", header: "Cabecera" },
      { accessorKey: "entidad_nombre", header: "Entidad" },
      { accessorKey: "vigente_desde", header: "Vigente desde" },
      {
        accessorKey: "vigente_hasta",
        header: "Vigente hasta",
        cell: ({ row }) => row.original.vigente_hasta ?? "Actual",
      },
    ];
    if (canWrite) {
      cols.push({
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
              title="Editar distrito"
              action={upsertDistrito.bind(null, ambito, row.original.id)}
            >
              <DistritoFields defaults={row.original} entidades={entidades} />
            </EntityDialog>
            {isAdmin && (
              <ConfirmDeleteButton
                action={deleteDistrito.bind(null, ambito, row.original.id)}
                itemLabel={`el distrito ${row.original.numero}`}
              />
            )}
          </div>
        ),
      });
    }
    return cols;
  }

  return (
    <Tabs defaultValue="federales">
      <TabsList>
        <TabsTrigger value="federales">Federales</TabsTrigger>
        <TabsTrigger value="locales">Locales</TabsTrigger>
      </TabsList>

      <TabsContent value="federales" className="pt-4">
        <DataTable
          columns={buildColumns("federal")}
          data={federales}
          searchPlaceholder="Buscar distrito federal..."
          emptyMessage="Sin distritos federales registrados."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nuevo distrito federal
                  </Button>
                }
                title="Nuevo distrito federal"
                action={upsertDistrito.bind(null, "federal", null)}
              >
                <DistritoFields entidades={entidades} />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>

      <TabsContent value="locales" className="pt-4">
        <DataTable
          columns={buildColumns("local")}
          data={locales}
          searchPlaceholder="Buscar distrito local..."
          emptyMessage="Sin distritos locales registrados."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nuevo distrito local
                  </Button>
                }
                title="Nuevo distrito local"
                action={upsertDistrito.bind(null, "local", null)}
              >
                <DistritoFields entidades={entidades} />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>
    </Tabs>
  );
}

function DistritoFields({
  defaults,
  entidades,
}: {
  defaults?: DistritoRow;
  entidades: Entidad[];
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="entidad_id">Entidad</Label>
        <Select name="entidad_id" defaultValue={defaults?.entidad_id}>
          <SelectTrigger id="entidad_id" className="w-full">
            <SelectValue placeholder="Selecciona una entidad" />
          </SelectTrigger>
          <SelectContent>
            {entidades.map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="numero">Número</Label>
          <Input
            id="numero"
            name="numero"
            type="number"
            min={1}
            defaultValue={defaults?.numero}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cabecera">Cabecera</Label>
          <Input id="cabecera" name="cabecera" defaultValue={defaults?.cabecera ?? ""} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="vigente_desde">Vigente desde</Label>
          <Input
            id="vigente_desde"
            name="vigente_desde"
            type="number"
            min={1900}
            max={2100}
            defaultValue={defaults?.vigente_desde}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="vigente_hasta">Vigente hasta</Label>
          <Input
            id="vigente_hasta"
            name="vigente_hasta"
            type="number"
            min={1900}
            max={2100}
            defaultValue={defaults?.vigente_hasta ?? ""}
            placeholder="Actual"
          />
        </div>
      </div>
    </>
  );
}
