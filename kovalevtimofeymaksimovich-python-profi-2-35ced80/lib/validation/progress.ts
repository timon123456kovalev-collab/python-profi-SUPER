import { z } from "zod";

export const completeTaskProgressSchema = z.object({
  taskId: z
    .string()
    .regex(/^task-\d{4}$/, "Некорректный идентификатор задания"),
  stages: z.object({
    read: z.literal(true),
    quiz: z.literal(true),
    code: z.literal(true),
  }),
});

export type CompleteTaskProgressInput = z.infer<
  typeof completeTaskProgressSchema
>;
