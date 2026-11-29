import { z } from "zod";
import { branchScheduleConfigFormSchema, branchScheduleConfigSchema } from "./schemas";

export type BranchScheduleConfig = z.infer<typeof branchScheduleConfigSchema>;
export type BranchScheduleConfigFormValues = z.infer<typeof branchScheduleConfigFormSchema>;
export type CreateBranchScheduleConfigDTO = BranchScheduleConfigFormValues & { branchId: number };
export type UpdateBranchScheduleConfigDTO = Partial<BranchScheduleConfigFormValues>;
