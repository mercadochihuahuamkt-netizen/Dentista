import { z } from "zod";

export const actorSchema = z.object({
  nombre_completo: z.string().trim().min(1, "Requerido").max(200),
  fecha_nacimiento: z.string().trim().optional().or(z.literal("")),
  genero: z.string().trim().max(30).optional().or(z.literal("")),
  biografia: z.string().trim().max(5000).optional().or(z.literal("")),
  activo: z.coerce.boolean().default(true),
});
export type ActorInput = z.infer<typeof actorSchema>;

export const trayectoriaSchema = z.object({
  actor_id: z.string().uuid(),
  cargo: z.string().trim().min(1, "Requerido").max(150),
  institucion: z.string().trim().max(150).optional().or(z.literal("")),
  partido_id: z.string().uuid().optional().nullable(),
  fecha_inicio: z.string().trim().optional().or(z.literal("")),
  fecha_fin: z.string().trim().optional().or(z.literal("")),
  descripcion: z.string().trim().max(2000).optional().or(z.literal("")),
});
export type TrayectoriaInput = z.infer<typeof trayectoriaSchema>;

export const candidaturaSchema = z.object({
  actor_id: z.string().uuid(),
  eleccion_id: z.string().uuid("Selecciona una elección"),
  partido_id: z.string().uuid().optional().nullable(),
  coalicion_id: z.string().uuid().optional().nullable(),
  cargo_disputado: z.string().trim().min(1, "Requerido").max(150),
  ambito: z.enum(["federal", "estatal", "municipal"]),
  entidad_id: z.string().uuid().optional().nullable(),
  municipio_id: z.string().uuid().optional().nullable(),
  propietario_suplente: z.enum(["propietario", "suplente"]).default("propietario"),
});
export type CandidaturaInput = z.infer<typeof candidaturaSchema>;
