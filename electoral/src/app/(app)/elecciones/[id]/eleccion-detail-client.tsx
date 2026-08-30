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
  upsertResultado,
  deleteResultado,
  upsertCasillaTotales,
  deleteCasillaTotales,
} from "../actions";
import type { CasillaTotales, Partido, ResultadoCasilla, UserRole } from "@/types/models";

type ResultadoRow = ResultadoCasilla & {
  casilla_label: string;
  partido_siglas: string | null;
  actor_nombre: string | null;
};
type TotalesRow = CasillaTotales & { casilla_label: string };
type CasillaOption = { id: string; label: string };
type CandidaturaOption = { id: string; label: string };

export function EleccionDetailClient({
  eleccionId,
  resultados,
  totales,
  casillas,
  partidos,
  candidaturas,
  role,
}: {
  eleccionId: string;
  resultados: ResultadoRow[];
  totales: TotalesRow[];
  casillas: CasillaOption[];
  partidos: Partido[];
  candidaturas: CandidaturaOption[];
  role: UserRole;
}) {
  const canWrite = role === "administrador" || role === "analista";
  const isAdmin = role === "administrador";

  const resultadoColumns: ColumnDef<ResultadoRow>[] = [
    { accessorKey: "casilla_label", header: "Casilla" },
    {
      accessorKey: "partido_siglas",
      header: "Partido",
      cell: ({ row }) => row.original.partido_siglas ?? "—",
    },
    {
      accessorKey: "actor_nombre",
      header: "Candidato",
      cell: ({ row }) => row.original.actor_nombre ?? "—",
    },
    { accessorKey: "votos", header: "Votos" },
  ];
  if (canWrite) {
    resultadoColumns.push({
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
            title="Editar resultado"
            action={upsertResultado.bind(null, eleccionId, row.original.id)}
          >
            <ResultadoFields
              defaults={row.original}
              casillas={casillas}
              partidos={partidos}
              candidaturas={candidaturas}
            />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteResultado.bind(null, eleccionId, row.original.id)}
              itemLabel="este resultado"
            />
          )}
        </div>
      ),
    });
  }

  const totalesColumns: ColumnDef<TotalesRow>[] = [
    { accessorKey: "casilla_label", header: "Casilla" },
    { accessorKey: "lista_nominal", header: "Lista nominal" },
    { accessorKey: "votos_totales", header: "Votos totales" },
    { accessorKey: "votos_nulos", header: "Nulos" },
    { accessorKey: "votos_no_registrados", header: "No registrados" },
  ];
  if (canWrite) {
    totalesColumns.push({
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
            title="Editar totales de casilla"
            action={upsertCasillaTotales.bind(null, eleccionId, row.original.id)}
          >
            <TotalesFields defaults={row.original} casillas={casillas} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteCasillaTotales.bind(null, eleccionId, row.original.id)}
              itemLabel="estos totales"
            />
          )}
        </div>
      ),
    });
  }

  return (
    <Tabs defaultValue="resultados">
      <TabsList>
        <TabsTrigger value="resultados">Resultados por casilla</TabsTrigger>
        <TabsTrigger value="totales">Totales por casilla</TabsTrigger>
      </TabsList>

      <TabsContent value="resultados" className="pt-4">
        <p className="mb-3 text-xs text-muted-foreground">
          Para cargas masivas usa el módulo{" "}
          <a href="/importar" className="underline">
            Importar Datos
          </a>
          . Aquí puedes hacer capturas o correcciones puntuales.
        </p>
        <DataTable
          columns={resultadoColumns}
          data={resultados}
          searchPlaceholder="Buscar por casilla o partido..."
          emptyMessage="Sin resultados capturados."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nuevo resultado
                  </Button>
                }
                title="Nuevo resultado"
                action={upsertResultado.bind(null, eleccionId, null)}
              >
                <ResultadoFields
                  casillas={casillas}
                  partidos={partidos}
                  candidaturas={candidaturas}
                />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>

      <TabsContent value="totales" className="pt-4">
        <DataTable
          columns={totalesColumns}
          data={totales}
          searchPlaceholder="Buscar por casilla..."
          emptyMessage="Sin totales capturados."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nuevos totales
                  </Button>
                }
                title="Nuevos totales de casilla"
                action={upsertCasillaTotales.bind(null, eleccionId, null)}
              >
                <TotalesFields casillas={casillas} />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>
    </Tabs>
  );
}

function ResultadoFields({
  defaults,
  casillas,
  partidos,
  candidaturas,
}: {
  defaults?: ResultadoRow;
  casillas: CasillaOption[];
  partidos: Partido[];
  candidaturas: CandidaturaOption[];
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="casilla_id">Casilla</Label>
        <Select name="casilla_id" defaultValue={defaults?.casilla_id}>
          <SelectTrigger id="casilla_id" className="w-full">
            <SelectValue placeholder="Selecciona una casilla" />
          </SelectTrigger>
          <SelectContent>
            {casillas.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
      <div className="space-y-1.5">
        <Label htmlFor="candidatura_id">Candidatura</Label>
        <Select name="candidatura_id" defaultValue={defaults?.candidatura_id ?? undefined}>
          <SelectTrigger id="candidatura_id" className="w-full">
            <SelectValue placeholder="Opcional" />
          </SelectTrigger>
          <SelectContent>
            {candidaturas.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="votos">Votos</Label>
        <Input
          id="votos"
          name="votos"
          type="number"
          min={0}
          defaultValue={defaults?.votos}
          required
        />
      </div>
    </>
  );
}

function TotalesFields({
  defaults,
  casillas,
}: {
  defaults?: TotalesRow;
  casillas: CasillaOption[];
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="casilla_id">Casilla</Label>
        <Select name="casilla_id" defaultValue={defaults?.casilla_id}>
          <SelectTrigger id="casilla_id" className="w-full">
            <SelectValue placeholder="Selecciona una casilla" />
          </SelectTrigger>
          <SelectContent>
            {casillas.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="lista_nominal">Lista nominal</Label>
          <Input
            id="lista_nominal"
            name="lista_nominal"
            type="number"
            min={0}
            defaultValue={defaults?.lista_nominal}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="votos_totales">Votos totales</Label>
          <Input
            id="votos_totales"
            name="votos_totales"
            type="number"
            min={0}
            defaultValue={defaults?.votos_totales}
            required
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="votos_nulos">Votos nulos</Label>
          <Input
            id="votos_nulos"
            name="votos_nulos"
            type="number"
            min={0}
            defaultValue={defaults?.votos_nulos}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="votos_no_registrados">No registrados</Label>
          <Input
            id="votos_no_registrados"
            name="votos_no_registrados"
            type="number"
            min={0}
            defaultValue={defaults?.votos_no_registrados}
            required
          />
        </div>
      </div>
    </>
  );
}
