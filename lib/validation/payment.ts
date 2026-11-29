import { z } from "zod";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export const manualPaymentSchema = z.object({
  senderName: z
    .string()
    .trim()
    .min(2, "Укажите ФИО отправителя перевода")
    .max(120, "ФИО слишком длинное"),
  paidAt: z
    .string()
    .trim()
    .regex(datePattern, "Укажите дату перевода")
    .refine(
      (value) => !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()),
      "Некорректная дата перевода"
    ),
  transactionRef: z
    .string()
    .trim()
    .max(64, "Номер операции слишком длинный")
    .optional(),
});

export type ManualPaymentSubmission = z.infer<typeof manualPaymentSchema>;
