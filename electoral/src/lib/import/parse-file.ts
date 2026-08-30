import "server-only";
import ExcelJS from "exceljs";
import Papa from "papaparse";

export interface ParsedSpreadsheet {
  headers: string[];
  rows: Record<string, string>[];
}

function cellToString(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "object") {
    if ("text" in value && typeof value.text === "string") return value.text;
    if ("result" in value) return cellToString(value.result as ExcelJS.CellValue);
    if ("richText" in value && Array.isArray(value.richText)) {
      return value.richText.map((r) => r.text).join("");
    }
    return "";
  }
  return String(value);
}

async function parseXlsx(buffer: Buffer): Promise<ParsedSpreadsheet> {
  const workbook = new ExcelJS.Workbook();
  // exceljs declara un `Buffer` ambiental global (extends ArrayBuffer) que
  // choca con el `Buffer<ArrayBufferLike>` de las @types/node actuales y
  // "envenena" el símbolo global `Buffer` en todo el proyecto, aunque en
  // tiempo de ejecución sigue siendo el mismo objeto Buffer de Node.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await workbook.xlsx.load(buffer as any);
  const sheet = workbook.worksheets[0];
  if (!sheet) return { headers: [], rows: [] };

  const matrix: string[][] = [];
  sheet.eachRow((row) => {
    const values = row.values as ExcelJS.CellValue[];
    matrix.push(values.slice(1).map(cellToString));
  });

  const [headerRow, ...dataRows] = matrix;
  const headers = (headerRow ?? []).map((h) => h.trim()).filter(Boolean);

  const rows = dataRows
    .filter((r) => r.some((cell) => cell.trim() !== ""))
    .map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? "").trim()])));

  return { headers, rows };
}

async function parseCsv(text: string): Promise<ParsedSpreadsheet> {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
    transform: (v) => v.trim(),
  });
  const headers = result.meta.fields ?? [];
  return { headers, rows: result.data };
}

export async function parseSpreadsheet(
  buffer: Buffer,
  filename: string
): Promise<ParsedSpreadsheet> {
  const ext = filename.toLowerCase().split(".").pop();
  if (ext === "csv") {
    return parseCsv(buffer.toString("utf-8"));
  }
  return parseXlsx(buffer);
}
