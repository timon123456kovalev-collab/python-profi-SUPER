import { z } from "zod";

export const adminLoginSchema = z.object({
  password: z
    .string()
    .min(1, "Введите пароль")
    .max(200, "Пароль слишком длинный"),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
