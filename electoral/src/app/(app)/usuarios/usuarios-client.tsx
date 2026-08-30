"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { inviteUser, updateUser, deleteUser } from "./actions";
import { ROLE_LABEL } from "@/lib/nav";
import type { Profile } from "@/types/models";

function initials(name: string | null) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "U";
}

export function UsuariosClient({
  usuarios,
  currentUserId,
}: {
  usuarios: Profile[];
  currentUserId: string;
}) {
  const columns: ColumnDef<Profile>[] = [
    {
      accessorKey: "full_name",
      header: "Usuario",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Avatar className="size-7">
            <AvatarFallback className="text-[10px]">
              {initials(row.original.full_name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">
              {row.original.full_name ?? "—"}
              {row.original.id === currentUserId && (
                <span className="ml-1 text-xs text-muted-foreground">(tú)</span>
              )}
            </p>
            <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: "Rol",
      cell: ({ row }) => <Badge variant="secondary">{ROLE_LABEL[row.original.role]}</Badge>,
    },
    {
      accessorKey: "is_active",
      header: "Estado",
      cell: ({ row }) => (
        <Badge variant={row.original.is_active ? "success" : "destructive"}>
          {row.original.is_active ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
    {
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
            title="Editar usuario"
            action={updateUser.bind(null, row.original.id)}
          >
            <EditUserFields defaults={row.original} />
          </EntityDialog>
          {row.original.id !== currentUserId && (
            <ConfirmDeleteButton
              action={deleteUser.bind(null, row.original.id)}
              itemLabel={`al usuario "${row.original.full_name ?? row.original.email}"`}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={usuarios}
      searchPlaceholder="Buscar usuario..."
      emptyMessage="Sin usuarios registrados."
      toolbar={
        <EntityDialog
          trigger={
            <Button size="sm">
              <Plus /> Invitar usuario
            </Button>
          }
          title="Invitar nuevo usuario"
          description="Se enviará un correo de invitación para que configure su contraseña."
          action={inviteUser}
          successMessage="Invitación enviada."
        >
          <InviteUserFields />
        </EntityDialog>
      }
    />
  );
}

function InviteUserFields() {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="full_name">Nombre completo</Label>
        <Input id="full_name" name="full_name" required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="role">Rol</Label>
        <Select name="role" defaultValue="consulta">
          <SelectTrigger id="role" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="administrador">Administrador</SelectItem>
            <SelectItem value="analista">Analista</SelectItem>
            <SelectItem value="consulta">Consulta</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

function EditUserFields({ defaults }: { defaults: Profile }) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="full_name">Nombre completo</Label>
        <Input id="full_name" name="full_name" defaultValue={defaults.full_name ?? ""} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="role">Rol</Label>
        <Select name="role" defaultValue={defaults.role}>
          <SelectTrigger id="role" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="administrador">Administrador</SelectItem>
            <SelectItem value="analista">Analista</SelectItem>
            <SelectItem value="consulta">Consulta</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="is_active" name="is_active" defaultChecked={defaults.is_active} />
        <Label htmlFor="is_active" className="font-normal">
          Usuario activo
        </Label>
      </div>
    </>
  );
}
