import { z } from "zod";

const trackerColorSchema = z.enum([
  "blue",
  "orange",
  "green",
  "purple",
  "pink",
]);

// Goal validation
const trackerGoalSchema = z.object({
  type: z.enum(["quantity", "duration"]),

  target: z
    .number()
    .int("Goal target must be a whole number")
    .min(1, "Goal target must be at least 1"),

  unit: z
    .string()
    .trim()
    .min(1, "Goal unit is required")
    .max(30, "Goal unit cannot exceed 30 characters"),

  startDate: z.coerce.date().optional(),

  deadline: z.coerce.date().optional(),
});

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

  goal: trackerGoalSchema.optional(),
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

    // null allows users to remove an existing goal.
    goal: trackerGoalSchema.nullable().optional(),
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