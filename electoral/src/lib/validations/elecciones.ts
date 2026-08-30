import { z } from "zod";

export const eleccionSchema = z.object({
  nombre: z.string().trim().min(1, "Requerido").max(150),
  tipo: z.enum([
    "presidencial",
    "gubernatura",
    "diputacion_federal",
    "diputacion_local",
    "alcaldia",
    "senaduria",
    "otro",
  ]),
  ambito: z.enum(["federal", "estatal", "municipal"]),
  entidad_id: z.string().uuid().optional().nullable(),
  anio: z.coerce.number().int().min(1900).max(2100),
  fecha: z.string().trim().min(1, "Requerido"),
  estado: z.enum(["planeada", "en_curso", "cerrada"]).default("planeada"),
});
export type EleccionInput = z.infer<typeof eleccionSchema>;

export const resultadoCasillaSchema = z.object({
  casilla_id: z.string().uuid("Selecciona una casilla"),
  partido_id: z.string().uuid().optional().nullable(),
  candidatura_id: z.string().uuid().optional().nullable(),
  votos: z.coerce.number().int().min(0, "No puede ser negativo"),
});
export type ResultadoCasillaInput = z.infer<typeof resultadoCasillaSchema>;

export const casillaTotalesSchema = z.object({
  casilla_id: z.string().uuid("Selecciona una casilla"),
  lista_nominal: z.coerce.number().int().min(0),
  votos_totales: z.coerce.number().int().min(0),
  votos_nulos: z.coerce.number().int().min(0),
  votos_no_registrados: z.coerce.number().int().min(0),
});
export type CasillaTotalesInput = z.infer<typeof casillaTotalesSchema>;
