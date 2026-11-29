import { z } from "zod";

const HHMM = /^\d{2}:\d{2}$/;

export const coverageRequirementFormSchema = z
  .object({
    daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1, "Chọn ít nhất 1 ngày"),
    startTime: z.string().regex(HHMM, "Nhập giờ bắt đầu"),
    endTime: z.string().regex(HHMM, "Nhập giờ kết thúc"),
    minHeadcount: z
      .number({ invalid_type_error: "Nhập số người" })
      .int("Phải là số nguyên")
      .min(1, "Ít nhất 1 người"),
    note: z.string().optional(),
  })
  .refine((d) => !d.startTime || !d.endTime || d.endTime > d.startTime, {
    message: "Giờ kết thúc phải sau giờ bắt đầu",
    path: ["endTime"],
  });

/** Entity as returned by the backend (times are floating wall-clock ISO strings). */
export const coverageRequirementSchema = z.object({
  id: z.number(),
  branchId: z.number(),
  daysOfWeek: z.array(z.number()),
  startTime: z.string(),
  endTime: z.string(),
  minHeadcount: z.number(),
  note: z.string().nullable().optional(),
  createdAt: z.string(),
  createdBy: z.number(),
  updatedAt: z.string(),
  updatedBy: z.number(),
});

/** Display order T2..CN, value = JS getDay() (0 = Sunday). */
export const WEEKDAY_OPTIONS = [
  { value: 1, label: "T2" },
  { value: 2, label: "T3" },
  { value: 3, label: "T4" },
  { value: 4, label: "T5" },
  { value: 5, label: "T6" },
  { value: 6, label: "T7" },
  { value: 0, label: "CN" },
] as const;
