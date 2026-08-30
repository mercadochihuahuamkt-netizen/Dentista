import { z } from "zod";

export const entidadSchema = z.object({
  clave: z.string().trim().min(1, "Requerido").max(10),
  nombre: z.string().trim().min(1, "Requerido").max(120),
});
export type EntidadInput = z.infer<typeof entidadSchema>;

export const municipioSchema = z.object({
  entidad_id: z.string().uuid("Selecciona una entidad"),
  clave: z.string().trim().min(1, "Requerido").max(10),
  nombre: z.string().trim().min(1, "Requerido").max(150),
});
export type MunicipioInput = z.infer<typeof municipioSchema>;

export const distritoSchema = z.object({
  entidad_id: z.string().uuid("Selecciona una entidad"),
  numero: z.coerce.number().int().positive("Debe ser mayor a 0"),
  cabecera: z.string().trim().max(150).optional().or(z.literal("")),
  vigente_desde: z.coerce.number().int().min(1900).max(2100),
  vigente_hasta: z.coerce.number().int().min(1900).max(2100).optional().nullable(),
});
export type DistritoInput = z.infer<typeof distritoSchema>;

export const seccionSchema = z.object({
  entidad_id: z.string().uuid("Selecciona una entidad"),
  municipio_id: z.string().uuid("Selecciona un municipio"),
  distrito_federal_id: z.string().uuid().optional().nullable(),
  distrito_local_id: z.string().uuid().optional().nullable(),
  clave_seccion: z.string().trim().min(1, "Requerido").max(10),
  tipo: z.enum(["urbana", "rural", "mixta"]),
  lista_nominal_actual: z.coerce.number().int().min(0).optional().nullable(),
});
export type SeccionInput = z.infer<typeof seccionSchema>;

export const casillaSchema = z.object({
  seccion_id: z.string().uuid("Selecciona una sección"),
  tipo: z.enum(["basica", "contigua", "extraordinaria", "especial"]),
  numero: z.string().trim().min(1, "Requerido").max(10),
  ubicacion: z.string().trim().max(250).optional().or(z.literal("")),
});
export type CasillaInput = z.infer<typeof casillaSchema>;
