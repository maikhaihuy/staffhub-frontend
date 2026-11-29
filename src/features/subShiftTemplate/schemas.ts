import { z } from "zod";
import { SHIFT_STATUS } from "../masterShiftTemplate/schemas";

export const SUB_SHIFT_TEMPLATE_TYPE = ["MAIN", "SUPPORT"] as const;

/**
 * Matches the real backend's CreateSubShiftTemplateDto/UpdateSubShiftTemplateDto.
 */
const subShiftTemplateBaseSchema = z.object({
  branchId: z.number(),
  masterShiftTemplateId: z.number(),
  name: z.string().min(1, "Nhập tên khung"),
  type: z.enum(SUB_SHIFT_TEMPLATE_TYPE),
  startTime: z.string().min(1, "Nhập giờ bắt đầu"),
  endTime: z.string().min(1, "Nhập giờ kết thúc"),
  maxAssignments: z.number().positive().nullable().optional(),
  // Minimum headcount (định mức); maxAssignments stays the ceiling. null clears it.
  requiredHeadcount: z
    .number()
    .int("Phải là số nguyên")
    .min(1, "Ít nhất 1")
    .nullable()
    .optional(),
  sortOrder: z.number().optional(),
  status: z.enum(SHIFT_STATUS).optional(),
  // Backend returns null for "no note"; the form edits it as a string.
  note: z.string().nullable().optional(),
});

// .refine() doesn't compose with .partial() on the same schema, so the
// end-after-start check lives only on the form/create schema; the update
// schema stays a plain partial (a patch may not include both fields).
export const subShiftTemplateFormSchema = subShiftTemplateBaseSchema
  .refine(
    (data) => !data.startTime || !data.endTime || data.endTime > data.startTime,
    { message: "Giờ kết thúc phải sau giờ bắt đầu", path: ["endTime"] }
  )
  .refine(
    (data) =>
      data.requiredHeadcount == null ||
      data.maxAssignments == null ||
      data.requiredHeadcount <= data.maxAssignments,
    { message: "Định mức không được lớn hơn số tối đa", path: ["requiredHeadcount"] }
  );

export const createSubShiftTemplateSchema = subShiftTemplateFormSchema;

export const updateSubShiftTemplateSchema = subShiftTemplateBaseSchema.partial();

/**
 * Full entity as returned by the backend.
 */
export const subShiftTemplateSchema = subShiftTemplateBaseSchema.extend({
  id: z.number(),
  createdAt: z.string(),
  createdBy: z.number(),
  updatedAt: z.string(),
  updatedBy: z.number(),
});
