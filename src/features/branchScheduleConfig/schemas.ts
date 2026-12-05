import { z } from "zod";

export const branchScheduleConfigFormSchema = z.object({
  // null = no limit
  maxKhungPerDay: z
    .number({ invalid_type_error: "Vui lòng nhập một số" })
    .int("Phải là số nguyên")
    .min(1, "Ít nhất 1")
    .nullable(),
  // The partial-registration flag is gone: partial registration is always
  // allowed (P2b). Never sent; zod strips it if the API still returns it.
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
