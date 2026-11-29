import { z } from "zod";

export const branchScheduleConfigFormSchema = z.object({
  // null = no limit
  maxKhungPerDay: z
    .number()
    .int("Phải là số nguyên")
    .min(1, "Ít nhất 1")
    .nullable(),
  allowCustomAvailabilityTime: z.boolean(),
});

export const branchScheduleConfigSchema = branchScheduleConfigFormSchema.extend({
  id: z.number(),
  branchId: z.number(),
  availabilityOpenDaysBefore: z.number().nullable().optional(),
  availabilityCloseHoursBefore: z.number().nullable().optional(),
  scheduleGenerationDay: z.number().nullable().optional(),
  note: z.string().nullable().optional(),
  createdAt: z.string(),
  createdBy: z.number(),
  updatedAt: z.string(),
  updatedBy: z.number(),
});
