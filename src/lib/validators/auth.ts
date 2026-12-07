import { z } from "zod";

export const emailSchema = z.object({
  email: z.string().min(1, "Saisissez votre adresse e-mail").email("Adresse e-mail invalide"),
});

export type EmailValues = z.infer<typeof emailSchema>;
