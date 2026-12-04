import axios from "@/lib/api/axios";
import { createCrudService } from "@/lib/api/createCrudService";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { MasterShift, CreateMasterShiftDTO, UpdateMasterShiftDTO } from "../types";

const base = createCrudService<MasterShift, CreateMasterShiftDTO, UpdateMasterShiftDTO>(
  API_ENDPOINTS.MASTER_SHIFTS.BASE
);

export const masterShiftService = {
  ...base,
  listByBranch: (branchId: number, from?: string, to?: string) =>
    base.list({ branchId, from, to }),

  /** Đóng cửa (day) / Nghỉ (khung) or reopen. 409 while it has assignments. */
  setClosed: async (id: number, isClosed: boolean): Promise<MasterShift> => {
    const res = await axios.patch<MasterShift>(API_ENDPOINTS.MASTER_SHIFTS.CLOSED(id), { isClosed });
    return res.data;
  },
};
