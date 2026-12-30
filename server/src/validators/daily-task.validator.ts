import { z } from "zod";

const dateSchema = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}$/,
    "Date must be in YYYY-MM-DD format",
  )
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);

    const date = new Date(
      Date.UTC(year!, month! - 1, day!),
    );

    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month! - 1 &&
      date.getUTCDate() === day
    );
  }, "Invalid calendar date");

export const createDailyTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Task title is required")
    .max(200, "Task title cannot exceed 200 characters"),

  date: dateSchema,
});

export const updateDailyTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Task title is required")
      .max(200, "Task title cannot exceed 200 characters")
      .optional(),

    date: dateSchema.optional(),
  })
  .refine(
    (data) => data.title !== undefined || data.date !== undefined,
    "At least one field is required",
  );

export type CreateDailyTaskInput = z.infer<
  typeof createDailyTaskSchema
>;

export type UpdateDailyTaskInput = z.infer<
  typeof updateDailyTaskSchema
>;