"use client";

import { useState } from "react";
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
import { upsertSeccion, deleteSeccion, upsertCasilla, deleteCasilla } from "../actions";
import type {
  Casilla,
  DistritoFederal,
  DistritoLocal,
  Entidad,
  Municipio,
  Seccion,
  UserRole,
} from "@/types/models";

type SeccionRow = Seccion & { municipio_nombre: string; entidad_nombre: string };
type CasillaRow = Casilla & { seccion_clave: string };

export function SeccionesClient({
  secciones,
  casillas,
  entidades,
  municipios,
  distritosFederales,
  distritosLocales,
  role,
}: {
  secciones: SeccionRow[];
  casillas: CasillaRow[];
  entidades: Entidad[];
  municipios: Municipio[];
  distritosFederales: DistritoFederal[];
  distritosLocales: DistritoLocal[];
  role: UserRole;
}) {
  const canWrite = role === "administrador" || role === "analista";
  const isAdmin = role === "administrador";

  const seccionColumns: ColumnDef<SeccionRow>[] = [
    { accessorKey: "clave_seccion", header: "Sección" },
    { accessorKey: "tipo", header: "Tipo" },
    { accessorKey: "municipio_nombre", header: "Municipio" },
    { accessorKey: "entidad_nombre", header: "Entidad" },
    { accessorKey: "lista_nominal_actual", header: "Lista nominal" },
  ];
  if (canWrite) {
    seccionColumns.push({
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
            title="Editar sección"
            action={upsertSeccion.bind(null, row.original.id)}
          >
            <SeccionFields
              defaults={row.original}
              entidades={entidades}
              municipios={municipios}
              distritosFederales={distritosFederales}
              distritosLocales={distritosLocales}
            />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteSeccion.bind(null, row.original.id)}
              itemLabel={`la sección ${row.original.clave_seccion}`}
            />
          )}
        </div>
      ),
    });
  }

  const casillaColumns: ColumnDef<CasillaRow>[] = [
    { accessorKey: "numero", header: "Número" },
    { accessorKey: "tipo", header: "Tipo" },
    { accessorKey: "seccion_clave", header: "Sección" },
    { accessorKey: "ubicacion", header: "Ubicación" },
  ];
  if (canWrite) {
    casillaColumns.push({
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
            title="Editar casilla"
            action={upsertCasilla.bind(null, row.original.id)}
          >
            <CasillaFields defaults={row.original} secciones={secciones} />
          </EntityDialog>
          {isAdmin && (
            <ConfirmDeleteButton
              action={deleteCasilla.bind(null, row.original.id)}
              itemLabel={`la casilla ${row.original.numero}`}
            />
          )}
        </div>
      ),
    });
  }

  return (
    <Tabs defaultValue="secciones">
      <TabsList>
        <TabsTrigger value="secciones">Secciones</TabsTrigger>
        <TabsTrigger value="casillas">Casillas</TabsTrigger>
      </TabsList>

      <TabsContent value="secciones" className="pt-4">
        <DataTable
          columns={seccionColumns}
          data={secciones}
          searchPlaceholder="Buscar sección..."
          emptyMessage="Sin secciones registradas."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nueva sección
                  </Button>
                }
                title="Nueva sección"
                action={upsertSeccion.bind(null, null)}
              >
                <SeccionFields
                  entidades={entidades}
                  municipios={municipios}
                  distritosFederales={distritosFederales}
                  distritosLocales={distritosLocales}
                />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>

      <TabsContent value="casillas" className="pt-4">
        <DataTable
          columns={casillaColumns}
          data={casillas}
          searchPlaceholder="Buscar casilla..."
          emptyMessage="Sin casillas registradas."
          toolbar={
            canWrite ? (
              <EntityDialog
                trigger={
                  <Button size="sm">
                    <Plus /> Nueva casilla
                  </Button>
                }
                title="Nueva casilla"
                action={upsertCasilla.bind(null, null)}
              >
                <CasillaFields secciones={secciones} />
              </EntityDialog>
            ) : undefined
          }
        />
      </TabsContent>
    </Tabs>
  );
}

function SeccionFields({
  defaults,
  entidades,
  municipios,
  distritosFederales,
  distritosLocales,
}: {
  defaults?: SeccionRow;
  entidades: Entidad[];
  municipios: Municipio[];
  distritosFederales: DistritoFederal[];
  distritosLocales: DistritoLocal[];
}) {
  const [entidadId, setEntidadId] = useState(defaults?.entidad_id ?? "");
  const municipiosFiltrados = municipios.filter((m) => m.entidad_id === entidadId);
  const distFedFiltrados = distritosFederales.filter((d) => d.entidad_id === entidadId);
  const distLocFiltrados = distritosLocales.filter((d) => d.entidad_id === entidadId);

  return (
    <>
      <div className="space-y-1.5">
        <Label>Entidad</Label>
        <Select value={entidadId} onValueChange={setEntidadId}>
          <SelectTrigger className="w-full">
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
        <input type="hidden" name="entidad_id" value={entidadId} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="municipio_id">Municipio</Label>
        <Select name="municipio_id" defaultValue={defaults?.municipio_id}>
          <SelectTrigger id="municipio_id" className="w-full">
            <SelectValue placeholder="Selecciona un municipio" />
          </SelectTrigger>
          <SelectContent>
            {municipiosFiltrados.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="distrito_federal_id">Distrito federal</Label>
          <Select name="distrito_federal_id" defaultValue={defaults?.distrito_federal_id ?? undefined}>
            <SelectTrigger id="distrito_federal_id" className="w-full">
              <SelectValue placeholder="Opcional" />
            </SelectTrigger>
            <SelectContent>
              {distFedFiltrados.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  Distrito {d.numero}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="distrito_local_id">Distrito local</Label>
          <Select name="distrito_local_id" defaultValue={defaults?.distrito_local_id ?? undefined}>
            <SelectTrigger id="distrito_local_id" className="w-full">
              <SelectValue placeholder="Opcional" />
            </SelectTrigger>
            <SelectContent>
              {distLocFiltrados.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  Distrito {d.numero}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="clave_seccion">Clave</Label>
          <Input
            id="clave_seccion"
            name="clave_seccion"
            defaultValue={defaults?.clave_seccion}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tipo">Tipo</Label>
          <Select name="tipo" defaultValue={defaults?.tipo ?? "urbana"}>
            <SelectTrigger id="tipo" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="urbana">Urbana</SelectItem>
              <SelectItem value="rural">Rural</SelectItem>
              <SelectItem value="mixta">Mixta</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lista_nominal_actual">Lista nominal</Label>
          <Input
            id="lista_nominal_actual"
            name="lista_nominal_actual"
            type="number"
            min={0}
            defaultValue={defaults?.lista_nominal_actual ?? ""}
          />
        </div>
      </div>
    </>
  );
}

function CasillaFields({
  defaults,
  secciones,
}: {
  defaults?: Casilla;
  secciones: SeccionRow[];
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="seccion_id">Sección</Label>
        <Select name="seccion_id" defaultValue={defaults?.seccion_id}>
          <SelectTrigger id="seccion_id" className="w-full">
            <SelectValue placeholder="Selecciona una sección" />
          </SelectTrigger>
          <SelectContent>
            {secciones.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.clave_seccion} — {s.municipio_nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="numero">Número</Label>
          <Input id="numero" name="numero" defaultValue={defaults?.numero} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tipo">Tipo</Label>
          <Select name="tipo" defaultValue={defaults?.tipo ?? "basica"}>
            <SelectTrigger id="tipo" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="basica">Básica</SelectItem>
              <SelectItem value="contigua">Contigua</SelectItem>
              <SelectItem value="extraordinaria">Extraordinaria</SelectItem>
              <SelectItem value="especial">Especial</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ubicacion">Ubicación</Label>
        <Input id="ubicacion" name="ubicacion" defaultValue={defaults?.ubicacion ?? ""} />
      </div>
    </>
  );
}
