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
import {
  upsertEntidad,
  deleteEntidad,
  upsertMunicipio,
  deleteMunicipio,
} from "./actions";
import type { Entidad, Municipio, UserRole } from "@/types/models";

export function GeografiaClient({
  entidades,
  municipios,
  role,
}: {
  entidades: Entidad[];
  municipios: (Municipio & { entidad_nombre: string })[];
  role: UserRole;
}) {
  const canWrite = role === "administrador" || role === "analista";
  const isAdmin = role === "administrador";

  const entidadColumns: ColumnDef<Entidad>[] = [
    { accessorKey: "clave", header: "Clave" },
    { accessorKey: "nombre", header: "Nombre" },
  ];
  if (canWrite) {
    entidadColumns.push({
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
            title="Editar entidad"
            action={upsertEntidad.bind(null, row.original.id)}
          >
            <EntidadFields defaults={row.original} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteEntidad.bind(null, row.original.id)}
              itemLabel={`la entidad "${row.original.nombre}"`}
            />
          )}
        </div>
      ),
    });
  }

  const municipioColumns: ColumnDef<Municipio & { entidad_nombre: string }>[] = [
    { accessorKey: "clave", header: "Clave" },
    { accessorKey: "nombre", header: "Municipio" },
    { accessorKey: "entidad_nombre", header: "Entidad" },
  ];
  if (canWrite) {
    municipioColumns.push({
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
            title="Editar municipio"
            action={upsertMunicipio.bind(null, row.original.id)}
          >
            <MunicipioFields defaults={row.original} entidades={entidades} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteMunicipio.bind(null, row.original.id)}
              itemLabel={`el municipio "${row.original.nombre}"`}
            />
          )}
        </div>
      ),
    });
  }

  return (
    <Tabs defaultValue="entidades">
      <TabsList>
        <TabsTrigger value="entidades">Entidades</TabsTrigger>
        <TabsTrigger value="municipios">Municipios</TabsTrigger>
      </TabsList>

      <TabsContent value="entidades" className="pt-4">
        <DataTable
          columns={entidadColumns}
          data={entidades}
          searchPlaceholder="Buscar entidad..."
          emptyMessage="Sin entidades registradas."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nueva entidad
                  </Button>
                }
                title="Nueva entidad"
                action={upsertEntidad.bind(null, null)}
              >
                <EntidadFields />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>

      <TabsContent value="municipios" className="pt-4">
        <DataTable
          columns={municipioColumns}
          data={municipios}
          searchPlaceholder="Buscar municipio..."
          emptyMessage="Sin municipios registrados."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nuevo municipio
                  </Button>
                }
                title="Nuevo municipio"
                action={upsertMunicipio.bind(null, null)}
              >
                <MunicipioFields entidades={entidades} />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>
    </Tabs>
  );
}

function EntidadFields({ defaults }: { defaults?: Entidad }) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="clave">Clave</Label>
        <Input id="clave" name="clave" defaultValue={defaults?.clave} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="nombre">Nombre</Label>
        <Input id="nombre" name="nombre" defaultValue={defaults?.nombre} required />
      </div>
    </>
  );
}

function MunicipioFields({
  defaults,
  entidades,
}: {
  defaults?: Municipio;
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
      <div className="space-y-1.5">
        <Label htmlFor="clave">Clave</Label>
        <Input id="clave" name="clave" defaultValue={defaults?.clave} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="nombre">Nombre</Label>
        <Input id="nombre" name="nombre" defaultValue={defaults?.nombre} required />
      </div>
    </>
  );
}
