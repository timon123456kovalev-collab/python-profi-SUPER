import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Укажите почту")
  .max(200, "Почта слишком длинная")
  .email("Введите корректный адрес почты")
  .transform((value) => value.toLowerCase());

export const accountSchema = z
  .string()
  .trim()
  .min(3, "Аккаунт должен содержать минимум 3 символа")
  .max(32, "Аккаунт слишком длинный")
  .regex(
    /^[A-Za-z0-9_.-]+$/,
    "Аккаунт: только латиница, цифры, точка, дефис и подчёркивание"
  )
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "Пароль должен содержать минимум 8 символов")
  .max(100, "Пароль слишком длинный");

const patronymicSchema = z
  .string()
  .trim()
  .min(1, "Укажите отчество")
  .max(100, "Отчество слишком длинное");

const birthDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Укажите дату рождения")
  .refine(
    (value) => !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()),
    "Некорректная дата рождения"
  )
  .refine((value) => {
    const birth = new Date(`${value}T00:00:00Z`);
    return birth.getTime() <= Date.now();
  }, "Дата рождения не может быть в будущем");

export const registerSchema = z.object({
  lastName: z
    .string()
    .trim()
    .min(1, "Укажите фамилию")
    .max(100, "Фамилия слишком длинная"),
  firstName: z
    .string()
    .trim()
    .min(1, "Укажите имя")
    .max(100, "Имя слишком длинное"),
  patronymic: patronymicSchema,
  birthDate: birthDateSchema,
  account: accountSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  account: accountSchema,
  password: z.string().min(1, "Введите пароль"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
