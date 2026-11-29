import { z } from "zod";

export const SHIFT_STATUS = ["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"] as const;

export const SHIFT_STATUS_LABEL: Record<(typeof SHIFT_STATUS)[number], string> = {
  DRAFT: "Nháp",
  ACTIVE: "Đang dùng",
  INACTIVE: "Tạm ngưng",
  ARCHIVED: "Đã lưu trữ",
};

/**
 * Fields editable via the create/update form - matches the real backend's
 * CreateMasterShiftTemplateDto/UpdateMasterShiftTemplateDto.
 */
const masterShiftTemplateBaseSchema = z.object({
  branchId: z.number(),
  name: z.string().min(1, "Nhập tên loại ca"),
  abbreviation: z.string().optional(),
  startTime: z.string().min(1, "Nhập giờ bắt đầu"),
  endTime: z.string().min(1, "Nhập giờ kết thúc"),
  status: z.enum(SHIFT_STATUS).optional(),
  note: z.string().optional(),
});

// .refine() doesn't compose with .partial() on the same schema, so the
// end-after-start check lives only on the form/create schema; the update
// schema stays a plain partial (a patch may not include both fields).
export const masterShiftTemplateFormSchema = masterShiftTemplateBaseSchema.refine(
  (data) => !data.startTime || !data.endTime || data.endTime > data.startTime,
  { message: "Giờ kết thúc phải sau giờ bắt đầu", path: ["endTime"] }
);

export const createMasterShiftTemplateSchema = masterShiftTemplateFormSchema;

export const updateMasterShiftTemplateSchema = masterShiftTemplateBaseSchema.partial();

/**
 * Full entity as returned by the backend - includes nested
 * subShiftTemplates/taskTemplates (empty arrays until those features exist).
 */
export const masterShiftTemplateSchema = masterShiftTemplateBaseSchema.extend({
  id: z.number(),
  createdAt: z.string(),
  createdBy: z.number(),
  updatedAt: z.string(),
  updatedBy: z.number(),
  branch: z
    .object({ id: z.number(), name: z.string(), abbreviation: z.string() })
    .optional(),
  subShiftTemplates: z.array(z.unknown()).optional(),
  taskTemplates: z.array(z.unknown()).optional(),
});
