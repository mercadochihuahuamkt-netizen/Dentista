"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2, Loader2, UploadCloud, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { IMPORT_FIELDS } from "@/lib/import/fields";
import { startImport, validateImport, commitImport, type StartImportResult } from "./actions";
import type { Entidad, Eleccion, ImportacionTipo } from "@/types/models";

const TIPO_LABEL: Record<ImportacionTipo, string> = {
  resultados_casilla: "Resultados por casilla",
  lista_nominal: "Lista nominal",
  secciones: "Catálogo de secciones",
  casillas: "Catálogo de casillas",
};

type Step = "contexto" | "mapeo" | "confirmar" | "resultado";

export function ImportarClient({
  entidades,
  elecciones,
}: {
  entidades: Entidad[];
  elecciones: Pick<Eleccion, "id" | "nombre" | "anio">[];
}) {
  const [step, setStep] = useState<Step>("contexto");
  const [pending, startTransition] = useTransition();

  const [tipo, setTipo] = useState<ImportacionTipo>("resultados_casilla");
  const [entidadId, setEntidadId] = useState("");
  const [eleccionId, setEleccionId] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [startResult, setStartResult] = useState<StartImportResult | null>(null);
  const [mapping, setMapping] = useState<Record<string, string | null>>({});
  const [validation, setValidation] = useState<{
    filasValidas: number;
    filasError: number;
    errores: { fila: number; mensaje: string }[];
  } | null>(null);
  const [commitResult, setCommitResult] = useState<{ success: boolean; message: string } | null>(
    null
  );

  const needsEleccion = tipo === "resultados_casilla" || tipo === "lista_nominal";

  function handleUpload() {
    if (!file) return toast.error("Selecciona un archivo.");
    if (!entidadId) return toast.error("Selecciona una entidad.");
    if (needsEleccion && !eleccionId) return toast.error("Selecciona una elección.");

    const formData = new FormData();
    formData.set("tipo", tipo);
    formData.set("entidad_id", entidadId);
    if (eleccionId) formData.set("eleccion_id", eleccionId);
    formData.set("file", file);

    startTransition(async () => {
      const result = await startImport(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setStartResult(result);
      setMapping(result.mapping ?? {});
      setStep("mapeo");
    });
  }

  function handleValidate() {
    if (!startResult?.importacionId) return;
    startTransition(async () => {
      const result = await validateImport(startResult.importacionId!, mapping, entidadId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setValidation({
        filasValidas: result.filasValidas ?? 0,
        filasError: result.filasError ?? 0,
        errores: result.errores ?? [],
      });
      setStep("confirmar");
    });
  }

  function handleCommit() {
    if (!startResult?.importacionId) return;
    startTransition(async () => {
      const result = await commitImport(startResult.importacionId!, mapping, entidadId);
      if (result.error) {
        setCommitResult({ success: false, message: result.error });
      } else {
        setCommitResult({
          success: true,
          message: `${result.filasInsertadas ?? 0} filas procesadas correctamente.`,
        });
        toast.success("Importación completada.");
      }
      setStep("resultado");
    });
  }

  function reset() {
    setStep("contexto");
    setFile(null);
    setStartResult(null);
    setMapping({});
    setValidation(null);
    setCommitResult(null);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asistente de importación</CardTitle>
        <CardDescription>
          Paso {["contexto", "mapeo", "confirmar", "resultado"].indexOf(step) + 1} de 4
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {step === "contexto" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Tipo de importación</Label>
              <Select value={tipo} onValueChange={(v) => setTipo(v as ImportacionTipo)}>
                <SelectTrigger className="w-full">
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
            </div>
            {needsEleccion && (
              <div className="space-y-1.5">
                <Label>Elección</Label>
                <Select value={eleccionId} onValueChange={setEleccionId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona una elección" />
                  </SelectTrigger>
                  <SelectContent>
                    {elecciones.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.nombre} ({e.anio})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="file">Archivo (.csv, .xlsx, .xls)</Label>
              <input
                id="file"
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium"
              />
            </div>
            <Button onClick={handleUpload} disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : <UploadCloud />}
              Subir y analizar
            </Button>
          </div>
        )}

        {step === "mapeo" && startResult && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {startResult.totalRows} filas detectadas. Confirma qué columna del archivo
              corresponde a cada campo.
            </p>
            <div className="space-y-3">
              {IMPORT_FIELDS[tipo].map((field) => (
                <div key={field.key} className="grid grid-cols-2 items-center gap-3">
                  <Label>
                    {field.label}
                    {field.required && <span className="text-destructive"> *</span>}
                  </Label>
                  <Select
                    value={mapping[field.key] ?? "__none__"}
                    onValueChange={(v) =>
                      setMapping((m) => ({ ...m, [field.key]: v === "__none__" ? null : v }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Sin mapear" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">Sin mapear</SelectItem>
                      {startResult.headers?.map((h) => (
                        <SelectItem key={h} value={h}>
                          {h}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>

            {startResult.previewRows && startResult.previewRows.length > 0 && (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {startResult.headers?.map((h) => (
                        <TableHead key={h}>{h}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {startResult.previewRows.map((row, i) => (
                      <TableRow key={i}>
                        {startResult.headers?.map((h) => (
                          <TableCell key={h}>{row[h]}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={reset} disabled={pending}>
                Cancelar
              </Button>
              <Button onClick={handleValidate} disabled={pending}>
                {pending && <Loader2 className="animate-spin" />} Validar
              </Button>
            </div>
          </div>
        )}

        {step === "confirmar" && validation && (
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="size-4 text-success" />
                {validation.filasValidas} filas válidas
              </div>
              <div className="flex items-center gap-2 text-sm">
                <XCircle className="size-4 text-destructive" />
                {validation.filasError} filas con error
              </div>
            </div>

            {validation.errores.length > 0 && (
              <div className="max-h-56 overflow-y-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">Fila</TableHead>
                      <TableHead>Error</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {validation.errores.map((e, i) => (
                      <TableRow key={i}>
                        <TableCell>{e.fila}</TableCell>
                        <TableCell className="text-destructive">{e.mensaje}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {validation.filasValidas === 0 ? (
              <p className="text-sm text-muted-foreground">
                No hay filas válidas para importar. Corrige el archivo o el mapeo y vuelve a
                intentar.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Se importarán únicamente las {validation.filasValidas} filas válidas.
              </p>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep("mapeo")} disabled={pending}>
                Regresar
              </Button>
              <Button onClick={handleCommit} disabled={pending || validation.filasValidas === 0}>
                {pending && <Loader2 className="animate-spin" />} Confirmar importación
              </Button>
            </div>
          </div>
        )}

        {step === "resultado" && commitResult && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {commitResult.success ? (
                <Badge variant="success">Completado</Badge>
              ) : (
                <Badge variant="destructive">Error</Badge>
              )}
              <span className="text-sm">{commitResult.message}</span>
            </div>
            <Button onClick={reset}>Nueva importación</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
