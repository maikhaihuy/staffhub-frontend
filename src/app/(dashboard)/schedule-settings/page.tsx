"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Clock, Loader2, Store } from "lucide-react";
import { RequireAbility } from "@/components/require-ability";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAbility } from "@/features/auth/hooks/useAbility";
import { useGetBranches } from "@/features/branch/hooks/useBranchQueries";
import BranchScheduleConfigForm from "@/features/branchScheduleConfig/components/branch-schedule-config-form";
import CoverageRequirementSection from "@/features/coverageRequirement/components/coverage-requirement-section";
import { allowedBranchIds } from "@/lib/casl/branchScope";

export default function ScheduleSettingsPage() {
  return (
    // Gated on `update`, not `read`: Employees read every scheduling subject
    // (to see their own shifts), so `read` would expose this Manager screen.
    <RequireAbility action="update" subject="branch-schedule-configs">
      <ScheduleSettings />
    </RequireAbility>
  );
}

function ScheduleSettings() {
  const { ability } = useAbility();
  const { data: allBranches, isLoading } = useGetBranches();

  // Only branches the user may change the config of: every branch for Admin,
  // their managed branches for a Manager.
  const branches = useMemo(() => {
    const ids = allowedBranchIds(ability, "update", "branch-schedule-configs");
    return (allBranches ?? []).filter((b) => ids === null || ids.includes(b.id));
  }, [ability, allBranches]);

  const can = (action: string, subject: string, branchId: number) => {
    const ids = allowedBranchIds(ability, action, subject);
    return ids === null || ids.includes(branchId);
  };

  const [selected, setSelected] = useState(0);
  useEffect(() => {
    if (branches.length === 0) return;
    setSelected((prev) => (branches.some((b) => b.id === prev) ? prev : branches[0].id));
  }, [branches]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="px-2 flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Cấu hình lịch</h1>
        <p className="text-sm text-muted-foreground">
          Quy tắc xếp ca của từng chi nhánh: số khung tối đa mỗi người, định mức người theo
          khoảng giờ.
        </p>
      </div>

      {branches.length === 0 ? (
        <div className="rounded-lg border bg-card p-8 text-center">
          <Store className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <p className="text-muted-foreground">Bạn chưa được giao quản lý chi nhánh nào.</p>
        </div>
      ) : (
        <Tabs value={selected.toString()} onValueChange={(v) => setSelected(+v)}>
          <TabsList>
            {branches.map((b) => (
              <TabsTrigger key={b.id} value={b.id.toString()}>
                {b.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {branches.map((b) => (
            <TabsContent key={b.id} value={b.id.toString()} className="flex flex-col gap-6">
              {selected === b.id && (
                <>
                  <BranchScheduleConfigForm
                    branchId={b.id}
                    canEdit={
                      can("update", "branch-schedule-configs", b.id) &&
                      can("create", "branch-schedule-configs", b.id)
                    }
                  />
                  <CoverageRequirementSection
                    branchId={b.id}
                    canCreate={can("create", "coverage-requirements", b.id)}
                    canUpdate={can("update", "coverage-requirements", b.id)}
                    canDelete={can("delete", "coverage-requirements", b.id)}
                  />
                  <div>
                    <Button variant="outline" className="gap-1" asChild>
                      <Link href={`/shifts?branchId=${b.id}`}>
                        <Clock className="h-4 w-4" />
                        Xem khung ca của chi nhánh
                      </Link>
                    </Button>
                  </div>
                </>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
