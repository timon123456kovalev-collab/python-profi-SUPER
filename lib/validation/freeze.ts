import { z } from "zod";

export const freezeUseSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Укажите корректную дату"),
});

export type FreezeUseInput = z.infer<typeof freezeUseSchema>;
