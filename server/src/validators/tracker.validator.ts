import { z } from "zod";

const trackerColorSchema = z.enum([
  "blue",
  "orange",
  "green",
  "purple",
  "pink",
]);

// Create tracker validation
export const createTrackerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tracker name must contain at least 2 characters")
    .max(50, "Tracker name cannot exceed 50 characters"),

  description: z
    .string()
    .trim()
    .max(200, "Description cannot exceed 200 characters")
    .optional(),

  color: trackerColorSchema.optional(),
});

// Update tracker validation
export const updateTrackerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Tracker name must contain at least 2 characters")
      .max(50, "Tracker name cannot exceed 50 characters")
      .optional(),

    description: z
      .string()
      .trim()
      .max(200, "Description cannot exceed 200 characters")
      .optional(),

    color: trackerColorSchema.optional(),

    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export type CreateTrackerInput = z.infer<
  typeof createTrackerSchema
>;

export type UpdateTrackerInput = z.infer<
  typeof updateTrackerSchema
>;