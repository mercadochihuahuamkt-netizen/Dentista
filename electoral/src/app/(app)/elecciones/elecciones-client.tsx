"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Plus, Pencil, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { upsertEleccion, deleteEleccion } from "./actions";
import type { Eleccion, Entidad, UserRole } from "@/types/models";

const TIPO_LABEL: Record<Eleccion["tipo"], string> = {
  presidencial: "Presidencial",
  gubernatura: "Gubernatura",
  diputacion_federal: "Diputación federal",
  diputacion_local: "Diputación local",
  alcaldia: "Alcaldía",
  senaduria: "Senaduría",
  otro: "Otro",
};

const ESTADO_VARIANT: Record<Eleccion["estado"], "secondary" | "warning" | "success"> = {
  planeada: "secondary",
  en_curso: "warning",
  cerrada: "success",
};

export function EleccionesClient({
  elecciones,
  entidades,
  role,
}: {
  elecciones: (Eleccion & { entidad_nombre: string | null })[];
  entidades: Entidad[];
  role: UserRole;
}) {
  const canWrite = role === "administrador" || role === "analista";
  const isAdmin = role === "administrador";

  const columns: ColumnDef<Eleccion & { entidad_nombre: string | null }>[] = [
    { accessorKey: "nombre", header: "Elección" },
    {
      accessorKey: "tipo",
      header: "Tipo",
      cell: ({ row }) => TIPO_LABEL[row.original.tipo],
    },
    { accessorKey: "anio", header: "Año" },
    {
      accessorKey: "entidad_nombre",
      header: "Entidad",
      cell: ({ row }) => row.original.entidad_nombre ?? "Nacional",
    },
    {
      accessorKey: "estado",
      header: "Estado",
      cell: ({ row }) => (
        <Badge variant={ESTADO_VARIANT[row.original.estado]}>
          {row.original.estado.replace("_", " ")}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/elecciones/${row.original.id}`}>
              <Eye className="size-4" />
            </Link>
          </Button>
          {canWrite && (
            <EntityDialog
              trigger={
                <Button variant="ghost" size="icon">
                  <Pencil className="size-4" />
                </Button>
              }
              title="Editar elección"
              action={upsertEleccion.bind(null, row.original.id)}
            >
              <EleccionFields defaults={row.original} entidades={entidades} />
            </EntityDialog>
          )}
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteEleccion.bind(null, row.original.id)}
              itemLabel={`la elección "${row.original.nombre}"`}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={elecciones}
      searchPlaceholder="Buscar elección..."
      emptyMessage="Sin elecciones registradas."
      toolbar={
        canWrite ? (
          <EntityDialog
            trigger={
              <Button size="sm">
                <Plus /> Nueva elección
              </Button>
            }
            title="Nueva elección"
            action={upsertEleccion.bind(null, null)}
          >
            <EleccionFields entidades={entidades} />
          </EntityDialog>
        ) : undefined
      }
    />
  );
}

function EleccionFields({
  defaults,
  entidades,
}: {
  defaults?: Eleccion;
  entidades: Entidad[];
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="nombre">Nombre</Label>
        <Input id="nombre" name="nombre" defaultValue={defaults?.nombre} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="tipo">Tipo</Label>
          <Select name="tipo" defaultValue={defaults?.tipo ?? "alcaldia"}>
            <SelectTrigger id="tipo" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(TIPO_LABEL).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="anio">Año</Label>
          <Input
            id="anio"
            name="anio"
            type="number"
            min={1900}
            max={2100}
            defaultValue={defaults?.anio}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fecha">Fecha</Label>
          <Input id="fecha" name="fecha" type="date" defaultValue={defaults?.fecha} required />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="entidad_id">Entidad (vacío = nacional)</Label>
        <Select name="entidad_id" defaultValue={defaults?.entidad_id ?? undefined}>
          <SelectTrigger id="entidad_id" className="w-full">
            <SelectValue placeholder="Nacional" />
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
        <Label htmlFor="estado">Estado</Label>
        <Select name="estado" defaultValue={defaults?.estado ?? "planeada"}>
          <SelectTrigger id="estado" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="planeada">Planeada</SelectItem>
            <SelectItem value="en_curso">En curso</SelectItem>
            <SelectItem value="cerrada">Cerrada</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
