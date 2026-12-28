import { z } from "zod";

export const statsQuerySchema = z.object({
  year: z.coerce
    .number()
    .int("Year must be an integer")
    .min(2000, "Year must be at least 2000")
    .max(2100, "Year cannot exceed 2100")
    .default(new Date().getFullYear()),
});

export const statsParamsSchema = z.object({
  trackerId: z.string().refine(
    (value) => /^[a-f\d]{24}$/i.test(value),
    "Invalid tracker ID",
  ),
});

export type StatsQueryInput = z.infer<typeof statsQuerySchema>;