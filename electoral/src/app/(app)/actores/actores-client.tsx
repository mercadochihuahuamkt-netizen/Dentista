"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Plus, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTable } from "@/components/data-table/data-table";
import { EntityDialog } from "@/components/data-table/entity-dialog";
import { upsertActor } from "./actions";
import type { ActorPolitico, UserRole } from "@/types/models";

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

export function ActoresClient({
  actores,
  role,
}: {
  actores: ActorPolitico[];
  role: UserRole;
}) {
  const canWrite = role === "administrador" || role === "analista";

  const columns: ColumnDef<ActorPolitico>[] = [
    {
      accessorKey: "nombre_completo",
      header: "Nombre",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Avatar className="size-7">
            <AvatarFallback className="text-[10px]">
              {initials(row.original.nombre_completo)}
            </AvatarFallback>
          </Avatar>
          <span className="font-medium">{row.original.nombre_completo}</span>
        </div>
      ),
    },
    {
      accessorKey: "activo",
      header: "Estado",
      cell: ({ row }) => (
        <Badge variant={row.original.activo ? "success" : "secondary"}>
          {row.original.activo ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/actores/${row.original.id}`}>
              <Eye className="size-4" />
            </Link>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={actores}
      searchPlaceholder="Buscar actor político..."
      emptyMessage="Sin actores registrados."
      toolbar={
        canWrite ? (
          <EntityDialog
            trigger={
              <Button size="sm">
                <Plus /> Nuevo actor
              </Button>
            }
            title="Nuevo actor político"
            action={upsertActor.bind(null, null)}
          >
            <ActorFields />
          </EntityDialog>
        ) : undefined
      }
    />
  );
}

export function ActorFields({ defaults }: { defaults?: ActorPolitico }) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="nombre_completo">Nombre completo</Label>
        <Input
          id="nombre_completo"
          name="nombre_completo"
          defaultValue={defaults?.nombre_completo}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="fecha_nacimiento">Fecha de nacimiento</Label>
          <Input
            id="fecha_nacimiento"
            name="fecha_nacimiento"
            type="date"
            defaultValue={defaults?.fecha_nacimiento ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="genero">Género</Label>
          <Input id="genero" name="genero" defaultValue={defaults?.genero ?? ""} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="biografia">Biografía</Label>
        <Textarea
          id="biografia"
          name="biografia"
          rows={4}
          defaultValue={defaults?.biografia ?? ""}
        />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="activo" name="activo" defaultChecked={defaults?.activo ?? true} />
        <Label htmlFor="activo" className="font-normal">
          Actor activo
        </Label>
      </div>
    </>
  );
}
