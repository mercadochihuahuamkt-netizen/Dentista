import { z } from "zod";

export const inviteUserSchema = z.object({
  email: z.string().trim().email("Correo inválido"),
  full_name: z.string().trim().min(1, "Requerido").max(150),
  role: z.enum(["administrador", "analista", "consulta"]),
});
export type InviteUserInput = z.infer<typeof inviteUserSchema>;

export const updateUserSchema = z.object({
  full_name: z.string().trim().min(1, "Requerido").max(150),
  role: z.enum(["administrador", "analista", "consulta"]),
  is_active: z
    .enum(["true", "false"])
    .transform((v) => v === "true"),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
