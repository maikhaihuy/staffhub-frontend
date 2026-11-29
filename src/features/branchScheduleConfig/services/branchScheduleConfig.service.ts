import { isAxiosError } from "axios";
import axios from "@/lib/api/axios";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import {
  BranchScheduleConfig,
  CreateBranchScheduleConfigDTO,
  UpdateBranchScheduleConfigDTO,
} from "../types";

export const branchScheduleConfigService = {
  /** `null` when the branch has no config yet (backend 404). */
  getByBranch: async (branchId: number): Promise<BranchScheduleConfig | null> => {
    try {
      const res = await axios.get<BranchScheduleConfig>(
        API_ENDPOINTS.BRANCH_SCHEDULE_CONFIGS.BY_BRANCH(branchId)
      );
      return res.data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return null;
      throw error;
    }
  },

  create: async (data: CreateBranchScheduleConfigDTO): Promise<BranchScheduleConfig> => {
    const res = await axios.post<BranchScheduleConfig>(
      API_ENDPOINTS.BRANCH_SCHEDULE_CONFIGS.BASE,
      data
    );
    return res.data;
  },

  update: async (id: number, data: UpdateBranchScheduleConfigDTO): Promise<BranchScheduleConfig> => {
    const res = await axios.patch<BranchScheduleConfig>(
      API_ENDPOINTS.BRANCH_SCHEDULE_CONFIGS.BY_ID(id),
      data
    );
    return res.data;
  },
};
