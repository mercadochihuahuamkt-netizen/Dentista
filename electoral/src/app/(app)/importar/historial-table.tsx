import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Importacion } from "@/types/models";

const ESTADO_VARIANT: Record<
  Importacion["estado"],
  "secondary" | "warning" | "success" | "destructive"
> = {
  pendiente: "secondary",
  validando: "warning",
  lista_para_confirmar: "warning",
  procesando: "warning",
  completado: "success",
  error: "destructive",
};

type ImportacionRow = Importacion & { usuario_nombre: string };

export function HistorialTable({ importaciones }: { importaciones: ImportacionRow[] }) {
  if (importaciones.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">Aún no se han realizado importaciones.</p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Archivo</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead>Usuario</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead className="text-right">Válidas</TableHead>
          <TableHead className="text-right">Errores</TableHead>
          <TableHead>Fecha</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {importaciones.map((imp) => (
          <TableRow key={imp.id}>
            <TableCell className="max-w-48 truncate">{imp.nombre_archivo}</TableCell>
            <TableCell>{imp.tipo}</TableCell>
            <TableCell>{imp.usuario_nombre}</TableCell>
            <TableCell>
              <Badge variant={ESTADO_VARIANT[imp.estado]}>{imp.estado.replace(/_/g, " ")}</Badge>
            </TableCell>
            <TableCell className="text-right tabular-nums">{imp.filas_validas}</TableCell>
            <TableCell className="text-right tabular-nums">{imp.filas_error}</TableCell>
            <TableCell>{new Date(imp.created_at).toLocaleString("es-MX")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
