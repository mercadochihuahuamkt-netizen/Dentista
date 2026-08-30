"use client";

import { useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Pencil, LineChart } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { upsertMedio, deleteMedio, upsertCuenta, deleteCuenta, upsertMencion, deleteMencion } from "./actions";
import type {
  ActorPolitico,
  Entidad,
  MedioDigital,
  MencionMedio,
  Partido,
  RedSocialCuenta,
  UserRole,
} from "@/types/models";

const TIPO_LABEL: Record<MedioDigital["tipo"], string> = {
  periodico: "Periódico",
  portal: "Portal",
  tv: "TV",
  radio: "Radio",
  revista: "Revista",
};
const PLATAFORMA_LABEL: Record<RedSocialCuenta["plataforma"], string> = {
  facebook: "Facebook",
  x: "X",
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
};
const SENTIMIENTO_VARIANT: Record<string, "success" | "secondary" | "destructive"> = {
  positivo: "success",
  neutral: "secondary",
  negativo: "destructive",
};

type CuentaRow = RedSocialCuenta & { propietario_nombre: string };
type MencionRow = MencionMedio & { medio_nombre: string; actor_nombre: string | null; partido_siglas: string | null };

export function MediosClient({
  medios,
  cuentas,
  menciones,
  entidades,
  actores,
  partidos,
  role,
}: {
  medios: MedioDigital[];
  cuentas: CuentaRow[];
  menciones: MencionRow[];
  entidades: Entidad[];
  actores: ActorPolitico[];
  partidos: Partido[];
  role: UserRole;
}) {
  const canWrite = role === "administrador" || role === "analista";
  const isAdmin = role === "administrador";

  const medioColumns: ColumnDef<MedioDigital>[] = [
    { accessorKey: "nombre", header: "Medio" },
    { accessorKey: "tipo", header: "Tipo", cell: ({ row }) => TIPO_LABEL[row.original.tipo] },
    { accessorKey: "cobertura_geografica", header: "Cobertura" },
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
    medioColumns.push({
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
            title="Editar medio"
            action={upsertMedio.bind(null, row.original.id)}
          >
            <MedioFields defaults={row.original} entidades={entidades} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteMedio.bind(null, row.original.id)}
              itemLabel={`el medio "${row.original.nombre}"`}
            />
          )}
        </div>
      ),
    });
  }

  const cuentaColumns: ColumnDef<CuentaRow>[] = [
    { accessorKey: "propietario_nombre", header: "Propietario" },
    {
      accessorKey: "plataforma",
      header: "Plataforma",
      cell: ({ row }) => PLATAFORMA_LABEL[row.original.plataforma],
    },
    { accessorKey: "usuario_handle", header: "Usuario" },
    {
      accessorKey: "seguidores_actual",
      header: "Seguidores",
      cell: ({ row }) => row.original.seguidores_actual.toLocaleString("es-MX"),
    },
    {
      id: "metricas",
      header: "",
      cell: ({ row }) => (
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/medios/cuentas/${row.original.id}`}>
            <LineChart className="size-4" /> Métricas
          </Link>
        </Button>
      ),
    },
  ];
  if (canWrite) {
    cuentaColumns.push({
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
            title="Editar cuenta"
            action={upsertCuenta.bind(null, row.original.id)}
          >
            <CuentaFields defaults={row.original} actores={actores} medios={medios} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteCuenta.bind(null, row.original.id)}
              itemLabel="esta cuenta"
            />
          )}
        </div>
      ),
    });
  }

  const mencionColumns: ColumnDef<MencionRow>[] = [
    { accessorKey: "titulo", header: "Título" },
    { accessorKey: "medio_nombre", header: "Medio" },
    {
      accessorKey: "actor_nombre",
      header: "Actor / Partido",
      cell: ({ row }) => row.original.actor_nombre ?? row.original.partido_siglas ?? "—",
    },
    {
      accessorKey: "sentimiento",
      header: "Sentimiento",
      cell: ({ row }) =>
        row.original.sentimiento ? (
          <Badge variant={SENTIMIENTO_VARIANT[row.original.sentimiento]}>
            {row.original.sentimiento}
          </Badge>
        ) : (
          "—"
        ),
    },
    {
      accessorKey: "fecha",
      header: "Fecha",
      cell: ({ row }) => new Date(row.original.fecha).toLocaleDateString("es-MX"),
    },
  ];
  if (canWrite) {
    mencionColumns.push({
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
            title="Editar mención"
            action={upsertMencion.bind(null, row.original.id)}
          >
            <MencionFields defaults={row.original} medios={medios} actores={actores} partidos={partidos} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteMencion.bind(null, row.original.id)}
              itemLabel="esta mención"
            />
          )}
        </div>
      ),
    });
  }

  return (
    <Tabs defaultValue="medios">
      <TabsList>
        <TabsTrigger value="medios">Medios</TabsTrigger>
        <TabsTrigger value="redes">Redes sociales</TabsTrigger>
        <TabsTrigger value="menciones">Menciones</TabsTrigger>
      </TabsList>

      <TabsContent value="medios" className="pt-4">
        <DataTable
          columns={medioColumns}
          data={medios}
          searchPlaceholder="Buscar medio..."
          emptyMessage="Sin medios registrados."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nuevo medio
                  </Button>
                }
                title="Nuevo medio digital"
                action={upsertMedio.bind(null, null)}
              >
                <MedioFields entidades={entidades} />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>

      <TabsContent value="redes" className="pt-4">
        <DataTable
          columns={cuentaColumns}
          data={cuentas}
          searchPlaceholder="Buscar cuenta..."
          emptyMessage="Sin cuentas registradas."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nueva cuenta
                  </Button>
                }
                title="Nueva cuenta de red social"
                action={upsertCuenta.bind(null, null)}
              >
                <CuentaFields actores={actores} medios={medios} />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>

      <TabsContent value="menciones" className="pt-4">
        <DataTable
          columns={mencionColumns}
          data={menciones}
          searchPlaceholder="Buscar mención..."
          emptyMessage="Sin menciones registradas."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nueva mención
                  </Button>
                }
                title="Nueva mención"
                action={upsertMencion.bind(null, null)}
              >
                <MencionFields medios={medios} actores={actores} partidos={partidos} />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>
    </Tabs>
  );
}

function MedioFields({ defaults, entidades }: { defaults?: MedioDigital; entidades: Entidad[] }) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="nombre">Nombre</Label>
        <Input id="nombre" name="nombre" defaultValue={defaults?.nombre} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="tipo">Tipo</Label>
          <Select name="tipo" defaultValue={defaults?.tipo ?? "portal"}>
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
          <Label htmlFor="cobertura_geografica">Cobertura</Label>
          <Select name="cobertura_geografica" defaultValue={defaults?.cobertura_geografica ?? "estatal"}>
            <SelectTrigger id="cobertura_geografica" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="nacional">Nacional</SelectItem>
              <SelectItem value="estatal">Estatal</SelectItem>
              <SelectItem value="municipal">Municipal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="entidad_id">Entidad</Label>
        <Select name="entidad_id" defaultValue={defaults?.entidad_id ?? undefined}>
          <SelectTrigger id="entidad_id" className="w-full">
            <SelectValue placeholder="Opcional" />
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
        <Label htmlFor="sitio_web">Sitio web</Label>
        <Input id="sitio_web" name="sitio_web" defaultValue={defaults?.sitio_web ?? ""} />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="activo" name="activo" defaultChecked={defaults?.activo ?? true} />
        <Label htmlFor="activo" className="font-normal">
          Medio activo
        </Label>
      </div>
    </>
  );
}

function CuentaFields({
  defaults,
  actores,
  medios,
}: {
  defaults?: RedSocialCuenta;
  actores: ActorPolitico[];
  medios: MedioDigital[];
}) {
  const [tipo, setTipo] = useState(defaults?.propietario_tipo ?? "actor");
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="propietario_tipo">Propietario</Label>
          <Select
            value={tipo}
            onValueChange={(v) => setTipo(v as "actor" | "medio")}
            name="propietario_tipo"
          >
            <SelectTrigger id="propietario_tipo" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="actor">Actor político</SelectItem>
              <SelectItem value="medio">Medio digital</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="plataforma">Plataforma</Label>
          <Select name="plataforma" defaultValue={defaults?.plataforma ?? "facebook"}>
            <SelectTrigger id="plataforma" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(PLATAFORMA_LABEL).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="propietario_id">
          {tipo === "actor" ? "Actor político" : "Medio digital"}
        </Label>
        <Select name="propietario_id" defaultValue={defaults?.propietario_id}>
          <SelectTrigger id="propietario_id" className="w-full">
            <SelectValue placeholder="Selecciona uno" />
          </SelectTrigger>
          <SelectContent>
            {(tipo === "actor" ? actores : medios).map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {"nombre_completo" in o ? o.nombre_completo : o.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="usuario_handle">Usuario</Label>
          <Input
            id="usuario_handle"
            name="usuario_handle"
            placeholder="@usuario"
            defaultValue={defaults?.usuario_handle ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="seguidores_actual">Seguidores</Label>
          <Input
            id="seguidores_actual"
            name="seguidores_actual"
            type="number"
            min={0}
            defaultValue={defaults?.seguidores_actual ?? 0}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="url">URL</Label>
        <Input id="url" name="url" defaultValue={defaults?.url ?? ""} />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="verificado" name="verificado" defaultChecked={defaults?.verificado ?? false} />
        <Label htmlFor="verificado" className="font-normal">
          Cuenta verificada
        </Label>
      </div>
    </>
  );
}

function MencionFields({
  defaults,
  medios,
  actores,
  partidos,
}: {
  defaults?: MencionMedio;
  medios: MedioDigital[];
  actores: ActorPolitico[];
  partidos: Partido[];
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="medio_id">Medio</Label>
        <Select name="medio_id" defaultValue={defaults?.medio_id}>
          <SelectTrigger id="medio_id" className="w-full">
            <SelectValue placeholder="Selecciona un medio" />
          </SelectTrigger>
          <SelectContent>
            {medios.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="actor_id">Actor (opcional)</Label>
          <Select name="actor_id" defaultValue={defaults?.actor_id ?? undefined}>
            <SelectTrigger id="actor_id" className="w-full">
              <SelectValue placeholder="Ninguno" />
            </SelectTrigger>
            <SelectContent>
              {actores.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.nombre_completo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="partido_id">Partido (opcional)</Label>
          <Select name="partido_id" defaultValue={defaults?.partido_id ?? undefined}>
            <SelectTrigger id="partido_id" className="w-full">
              <SelectValue placeholder="Ninguno" />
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
      <div className="space-y-1.5">
        <Label htmlFor="titulo">Título</Label>
        <Input id="titulo" name="titulo" defaultValue={defaults?.titulo} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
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
          <Label htmlFor="sentimiento">Sentimiento</Label>
          <Select name="sentimiento" defaultValue={defaults?.sentimiento ?? undefined}>
            <SelectTrigger id="sentimiento" className="w-full">
              <SelectValue placeholder="Sin definir" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="positivo">Positivo</SelectItem>
              <SelectItem value="neutral">Neutral</SelectItem>
              <SelectItem value="negativo">Negativo</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="url">URL</Label>
        <Input id="url" name="url" defaultValue={defaults?.url ?? ""} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="resumen">Resumen</Label>
        <Textarea id="resumen" name="resumen" rows={3} defaultValue={defaults?.resumen ?? ""} />
      </div>
    </>
  );
}
