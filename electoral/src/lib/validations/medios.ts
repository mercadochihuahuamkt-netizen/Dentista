import { z } from "zod";

export const medioSchema = z.object({
  nombre: z.string().trim().min(1, "Requerido").max(150),
  tipo: z.enum(["periodico", "portal", "tv", "radio", "revista"]),
  cobertura_geografica: z.enum(["nacional", "estatal", "municipal"]),
  entidad_id: z.string().uuid().optional().nullable(),
  sitio_web: z.string().trim().max(300).optional().or(z.literal("")),
  activo: z.coerce.boolean().default(true),
});
export type MedioInput = z.infer<typeof medioSchema>;

export const cuentaSchema = z.object({
  propietario_tipo: z.enum(["actor", "medio"]),
  propietario_id: z.string().uuid("Selecciona un propietario"),
  plataforma: z.enum(["facebook", "x", "instagram", "tiktok", "youtube"]),
  usuario_handle: z.string().trim().max(100).optional().or(z.literal("")),
  url: z.string().trim().max(300).optional().or(z.literal("")),
  verificado: z.coerce.boolean().default(false),
  seguidores_actual: z.coerce.number().int().min(0).default(0),
});
export type CuentaInput = z.infer<typeof cuentaSchema>;

export const metricaSchema = z.object({
  fecha: z.string().trim().min(1, "Requerido"),
  seguidores: z.coerce.number().int().min(0),
  publicaciones: z.coerce.number().int().min(0),
  likes: z.coerce.number().int().min(0),
  comentarios: z.coerce.number().int().min(0),
  compartidos: z.coerce.number().int().min(0),
});
export type MetricaInput = z.infer<typeof metricaSchema>;

export const publicacionSchema = z.object({
  fecha: z.string().trim().min(1, "Requerido"),
  contenido_resumen: z.string().trim().max(500).optional().or(z.literal("")),
  url: z.string().trim().max(300).optional().or(z.literal("")),
  likes: z.coerce.number().int().min(0).default(0),
  comentarios: z.coerce.number().int().min(0).default(0),
  compartidos: z.coerce.number().int().min(0).default(0),
  alcance: z.coerce.number().int().min(0).optional().nullable(),
});
export type PublicacionInput = z.infer<typeof publicacionSchema>;

export const mencionSchema = z
  .object({
    medio_id: z.string().uuid("Selecciona un medio"),
    actor_id: z.string().uuid().optional().nullable(),
    partido_id: z.string().uuid().optional().nullable(),
    fecha: z.string().trim().min(1, "Requerido"),
    titulo: z.string().trim().min(1, "Requerido").max(300),
    url: z.string().trim().max(300).optional().or(z.literal("")),
    sentimiento: z.enum(["positivo", "neutral", "negativo"]).optional().nullable(),
    resumen: z.string().trim().max(1000).optional().or(z.literal("")),
  })
  .refine((v) => v.actor_id || v.partido_id, {
    message: "Selecciona al menos un actor o un partido",
    path: ["actor_id"],
  });
export type MencionInput = z.infer<typeof mencionSchema>;
