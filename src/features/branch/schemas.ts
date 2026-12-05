import { z } from "zod";

/**
 * Fields editable via the create/update form - matches the real backend's
 * CreateBranchDto/UpdateBranchDto (see staffhub-backend/.../create-branch.dto.ts).
 */
export const branchFormSchema = z.object({
  name: z.string().min(1, { message: "Nhập tên chi nhánh" }),
  abbreviation: z.string().min(1, { message: "Nhập tên viết tắt" }),
  address: z.string().min(1, { message: "Nhập địa chỉ" }),
  phone: z.string().optional(),
  email: z
    .string()
    .refine((val) => val === "" || z.string().email().safeParse(val).success, {
      message: "Email không hợp lệ",
    })
    .optional(),
});

export const createBranchSchema = branchFormSchema;

export const updateBranchSchema = branchFormSchema.partial();

/**
 * Full entity as returned by the backend (BranchResponseDto) - includes
 * server-assigned fields the form never touches.
 */
export const branchSchema = branchFormSchema.extend({
  id: z.number(),
  createdAt: z.string(),
  createdBy: z.number(),
  updatedAt: z.string(),
  updatedBy: z.number(),
  employees: z.array(z.object({ id: z.number(), fullName: z.string() })).optional(),
});
