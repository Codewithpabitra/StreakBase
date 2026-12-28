import { z } from "zod";

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year!, month! - 1, day!));

    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month! - 1 &&
      date.getUTCDate() === day
    );
  }, "Invalid calendar date");

export const upsertDailyEntrySchema = z.object({
  date: dateSchema,
  completed: z.boolean().default(true),
  note: z.string().trim().max(500).optional(),
});

export type UpsertDailyEntryInput = z.infer<
  typeof upsertDailyEntrySchema
>;