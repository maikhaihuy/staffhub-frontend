import { useGetEmployee } from "../hooks/useEmployeeQueries";
import { useCreateEmployee, useUpdateEmployee } from "../hooks/useEmployeeMutations";
import { useGetBranches } from "../../branch/hooks/useBranchQueries";
import EmployeeForm from "./form";
import { EmployeeFormValues } from "../types";
import { employeeFormSchema } from "../schemas/employee.schema";
import DrawerForm from "@/components/shared/drawer-form";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/shared/icon-button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { CheckIcon, CopyIcon } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useAbility } from "@/features/auth/hooks/useAbility";
import { allowedBranchIds } from "@/lib/casl/branchScope";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type EmployeeDetailProps = {
  id: number;
  open: boolean;
  setOpen: (open: boolean) => void;
};

export default function EmployeeDetail({ id, open, setOpen }: EmployeeDetailProps) {
  const formId = "employee-form";

  const { data: employee, isLoading } = useGetEmployee(id);
  const { ability } = useAbility();
  const { data: allBranches, isLoading: isBranchesLoading } = useGetBranches();
  // Only offer branches the user manages (every branch for Admin). A branch the
  // employee already has but the user doesn't manage stays in branchIds - it's
  // just not shown, so saving never drops it.
  const branches = useMemo(() => {
    const ids = allowedBranchIds(ability, id ? "update" : "create", "employees");
    return (allBranches ?? []).filter((b) => ids === null || ids.includes(b.id));
  }, [ability, allBranches, id]);

  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: employee || { branchIds: [] },
  });
  const {
    formState: { isDirty },
  } = form;

  // Reset form when employeeData changes (for edit)
  useEffect(() => {
    if (employee) {
      form.reset({
        ...employee,
        // The API embeds `branches`; the form edits `branchIds`.
        branchIds: employee.branches?.map((b) => b.id) ?? [],
        // <input type="date"> wants YYYY-MM-DD; a @db.Date is UTC midnight,
        // so the first 10 chars are the calendar day.
        terminationDate: employee.terminationDate
          ? employee.terminationDate.slice(0, 10)
          : null,
      });
    } else {
      form.reset({
        fullName: "",
        phoneNumber: "",
        branchIds: [],
      });
    }
  }, [employee, form]);

  const createMutation = useCreateEmployee(form);
  const updateMutation = useUpdateEmployee(form);

  // The temporary password is returned exactly once, in the create
  // response - it's never sent to the employee automatically yet, so it's
  // held here just long enough for an admin to copy it out.
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (data: EmployeeFormValues) => {
    const sanitizedData = {
      ...data,
      fullName: data.fullName.trim(),
      phoneNumber: data.phoneNumber.replace(/[^0-9+()-\s]/g, "").trim(),
      // Edit: empty clears it (null). Create: empty is simply omitted.
      terminationDate: data.terminationDate || (employee?.id ? null : undefined),
    };

    if (employee && employee.id) {
      updateMutation.mutate(
        { id: employee.id, ...sanitizedData },
        { onSuccess: () => setOpen(false) }
      );
    } else {
      createMutation.mutate(sanitizedData, {
        onSuccess: (created) => {
          setOpen(false);
          if (created.temporaryPassword) {
            setTempPassword(created.temporaryPassword);
          }
        },
      });
    }
  };

  const handleCopyTempPassword = async () => {
    if (!tempPassword) return;
    await navigator.clipboard.writeText(tempPassword);
    setCopied(true);
    toast.success("Đã sao chép mật khẩu tạm thời");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDiscard = () => {
    form.reset();
    setOpen(false);
  };

  const loading = isLoading || isBranchesLoading;

  return (
    <>
      <DrawerForm
        open={open}
        setOpen={setOpen}
        title={employee ? "Sửa nhân viên" : "Thêm nhân viên"}
        description={employee ? "Cập nhật thông tin nhân viên" : "Tạo nhân viên mới"}
        isPreventInteractOutside={loading || isDirty}
        footer={
          <>
            <Button
              type="submit"
              form={formId}
              className="bg-blue-600 text-white py-2 px-4 rounded"
              disabled={loading || !isDirty}
            >
              {loading ? "Đang lưu..." : "Lưu"}
            </Button>
            <Button
              variant="outline"
              className="py-2 px-4 rounded"
              onClick={() => handleDiscard()}
              disabled={loading || !isDirty}
            >
              Huỷ thay đổi
            </Button>
          </>
        }
      >
        <EmployeeForm
          formId={formId}
          form={form}
          onSubmit={handleSubmit}
          error={form.formState.errors?.root?.message}
          branches={branches}
        />
      </DrawerForm>

      <Dialog open={tempPassword !== null} onOpenChange={(open) => !open && setTempPassword(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mật khẩu tạm thời</DialogTitle>
            <DialogDescription>
              Sao chép mật khẩu này và gửi cho nhân viên. Mật khẩu sẽ không hiển thị lại sau khi
              đóng hộp thoại này.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2">
            <Input readOnly value={tempPassword ?? ""} className="font-mono" />
            <IconButton
              type="button"
              variant="outline"
              label={copied ? "Đã sao chép mật khẩu tạm" : "Sao chép mật khẩu tạm"}
              tooltip={copied ? "Đã sao chép" : "Sao chép"}
              onClick={handleCopyTempPassword}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
            </IconButton>
          </div>
          <DialogFooter>
            <Button type="button" onClick={() => setTempPassword(null)}>
              Đã sao chép
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
