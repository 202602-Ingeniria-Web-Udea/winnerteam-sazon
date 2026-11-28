import { z } from "zod";

const list = z.array(z.string().trim().min(1).max(40)).max(12).optional();

export const PreferencesSchema = z.object({
  restrictions: list,
  allergies: list,
  skill: z.enum(["principiante", "intermedio", "avanzado"]).optional(),
  time_minutes: z.coerce.number().int().min(5).max(180).optional(),
  servings: z.coerce.number().int().min(1).max(8).optional(),
  likes: z.string().max(300).optional(),
  dislikes: z.string().max(300).optional(),
});
