import { z } from "zod";

export const partidoSchema = z.object({
  siglas: z.string().trim().min(1, "Requerido").max(20).toUpperCase(),
  nombre: z.string().trim().min(1, "Requerido").max(150),
  color_hex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Usa un color hexadecimal, ej. #2a78d6")
    .optional()
    .or(z.literal("")),
  fecha_registro: z.string().trim().optional().or(z.literal("")),
  activo: z.coerce.boolean().default(true),
});
export type PartidoInput = z.infer<typeof partidoSchema>;

export const coalicionSchema = z.object({
  eleccion_id: z.string().uuid("Selecciona una elección"),
  nombre: z.string().trim().min(1, "Requerido").max(150),
});
export type CoalicionInput = z.infer<typeof coalicionSchema>;
