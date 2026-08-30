"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/data-table/data-table";
import type { AuditLog } from "@/types/models";

type AuditLogRow = AuditLog & { usuario_nombre: string };

const ACCION_VARIANT: Record<AuditLog["accion"], "success" | "warning" | "destructive"> = {
  insert: "success",
  update: "warning",
  delete: "destructive",
};

export function AuditoriaClient({ logs }: { logs: AuditLogRow[] }) {
  const columns: ColumnDef<AuditLogRow>[] = [
    {
      accessorKey: "created_at",
      header: "Fecha",
      cell: ({ row }) => new Date(row.original.created_at).toLocaleString("es-MX"),
    },
    { accessorKey: "usuario_nombre", header: "Usuario" },
    {
      accessorKey: "accion",
      header: "Acción",
      cell: ({ row }) => (
        <Badge variant={ACCION_VARIANT[row.original.accion]}>{row.original.accion}</Badge>
      ),
    },
    { accessorKey: "tabla_afectada", header: "Tabla" },
    {
      accessorKey: "registro_id",
      header: "Registro",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.registro_id?.slice(0, 8) ?? "—"}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={logs}
      searchPlaceholder="Buscar por usuario o tabla..."
      emptyMessage="Sin actividad registrada."
    />
  );
}
