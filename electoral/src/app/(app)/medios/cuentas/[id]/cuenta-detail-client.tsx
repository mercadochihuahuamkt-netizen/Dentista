"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DataTable } from "@/components/data-table/data-table";
import { EntityDialog } from "@/components/data-table/entity-dialog";
import { ConfirmDeleteButton } from "@/components/data-table/confirm-delete-button";
import {
  upsertMetrica,
  deleteMetrica,
  upsertPublicacion,
  deletePublicacion,
} from "../../actions";
import type { MetricaDigitalHistorico, Publicacion, UserRole } from "@/types/models";

export function CuentaDetailClient({
  cuentaId,
  metricas,
  publicaciones,
  role,
}: {
  cuentaId: string;
  metricas: MetricaDigitalHistorico[];
  publicaciones: Publicacion[];
  role: UserRole;
}) {
  const canWrite = role === "administrador" || role === "analista";
  const isAdmin = role === "administrador";

  const metricaColumns: ColumnDef<MetricaDigitalHistorico>[] = [
    { accessorKey: "fecha", header: "Fecha" },
    {
      accessorKey: "seguidores",
      header: "Seguidores",
      cell: ({ row }) => row.original.seguidores.toLocaleString("es-MX"),
    },
    { accessorKey: "publicaciones", header: "Publicaciones" },
    {
      accessorKey: "engagement_rate",
      header: "Engagement",
      cell: ({ row }) =>
        row.original.engagement_rate != null
          ? `${(row.original.engagement_rate * 100).toFixed(2)}%`
          : "—",
    },
  ];
  if (canWrite) {
    metricaColumns.push({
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
            title="Editar métrica"
            action={upsertMetrica.bind(null, cuentaId, row.original.id)}
          >
            <MetricaFields defaults={row.original} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteMetrica.bind(null, cuentaId, row.original.id)}
              itemLabel="esta métrica"
            />
          )}
        </div>
      ),
    });
  }

  const publicacionColumns: ColumnDef<Publicacion>[] = [
    {
      accessorKey: "fecha",
      header: "Fecha",
      cell: ({ row }) => new Date(row.original.fecha).toLocaleString("es-MX"),
    },
    { accessorKey: "contenido_resumen", header: "Contenido" },
    { accessorKey: "likes", header: "Likes" },
    { accessorKey: "comentarios", header: "Comentarios" },
    { accessorKey: "compartidos", header: "Compartidos" },
  ];
  if (canWrite) {
    publicacionColumns.push({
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
            title="Editar publicación"
            action={upsertPublicacion.bind(null, cuentaId, row.original.id)}
          >
            <PublicacionFields defaults={row.original} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deletePublicacion.bind(null, cuentaId, row.original.id)}
              itemLabel="esta publicación"
            />
          )}
        </div>
      ),
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Métricas históricas</h2>
          {canWrite && (
            <EntityDialog
              trigger={
                <Button size="sm" variant="outline">
                  <Plus /> Agregar métrica
                </Button>
              }
              title="Nueva métrica histórica"
              action={upsertMetrica.bind(null, cuentaId, null)}
            >
              <MetricaFields />
            </EntityDialog>
          )}
        </div>
        <DataTable
          columns={metricaColumns}
          data={metricas}
          searchPlaceholder="Buscar por fecha..."
          emptyMessage="Sin métricas registradas."
        />
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Publicaciones destacadas</h2>
          {canWrite && (
            <EntityDialog
              trigger={
                <Button size="sm" variant="outline">
                  <Plus /> Agregar publicación
                </Button>
              }
              title="Nueva publicación"
              action={upsertPublicacion.bind(null, cuentaId, null)}
            >
              <PublicacionFields />
            </EntityDialog>
          )}
        </div>
        <DataTable
          columns={publicacionColumns}
          data={publicaciones}
          searchPlaceholder="Buscar por contenido..."
          emptyMessage="Sin publicaciones registradas."
        />
      </div>
    </div>
  );
}

function MetricaFields({ defaults }: { defaults?: MetricaDigitalHistorico }) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="fecha">Fecha</Label>
        <Input id="fecha" name="fecha" type="date" defaultValue={defaults?.fecha} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="seguidores">Seguidores</Label>
          <Input
            id="seguidores"
            name="seguidores"
            type="number"
            min={0}
            defaultValue={defaults?.seguidores}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="publicaciones">Publicaciones</Label>
          <Input
            id="publicaciones"
            name="publicaciones"
            type="number"
            min={0}
            defaultValue={defaults?.publicaciones ?? 0}
            required
          />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="likes">Likes</Label>
          <Input id="likes" name="likes" type="number" min={0} defaultValue={defaults?.likes ?? 0} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="comentarios">Comentarios</Label>
          <Input
            id="comentarios"
            name="comentarios"
            type="number"
            min={0}
            defaultValue={defaults?.comentarios ?? 0}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="compartidos">Compartidos</Label>
          <Input
            id="compartidos"
            name="compartidos"
            type="number"
            min={0}
            defaultValue={defaults?.compartidos ?? 0}
            required
          />
        </div>
      </div>
    </>
  );
}

function PublicacionFields({ defaults }: { defaults?: Publicacion }) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="fecha">Fecha</Label>
        <Input
          id="fecha"
          name="fecha"
          type="datetime-local"
          defaultValue={defaults?.fecha ? defaults.fecha.slice(0, 16) : ""}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="contenido_resumen">Contenido (resumen)</Label>
        <Textarea
          id="contenido_resumen"
          name="contenido_resumen"
          rows={2}
          defaultValue={defaults?.contenido_resumen ?? ""}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="url">URL</Label>
        <Input id="url" name="url" defaultValue={defaults?.url ?? ""} />
      </div>
      <div className="grid grid-cols-4 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="likes">Likes</Label>
          <Input id="likes" name="likes" type="number" min={0} defaultValue={defaults?.likes ?? 0} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="comentarios">Coment.</Label>
          <Input
            id="comentarios"
            name="comentarios"
            type="number"
            min={0}
            defaultValue={defaults?.comentarios ?? 0}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="compartidos">Compart.</Label>
          <Input
            id="compartidos"
            name="compartidos"
            type="number"
            min={0}
            defaultValue={defaults?.compartidos ?? 0}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="alcance">Alcance</Label>
          <Input id="alcance" name="alcance" type="number" min={0} defaultValue={defaults?.alcance ?? ""} />
        </div>
      </div>
    </>
  );
}
