"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { AlertTriangle, Calendar, CalendarX2, ChevronLeft, ChevronRight, Settings } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAbility } from "@/features/auth/hooks/useAbility";
import { useGetBranches } from "@/features/branch/hooks/useBranchQueries";
import { useGetEmployees } from "@/features/employee/hooks/useEmployeeQueries";
import { allowedBranchIds } from "@/lib/casl/branchScope";
import { toDateOnlyString } from "@/lib/utils/dateTimeHelpers";
import { AxiosError } from "axios";
import { ValidationErrorBody } from "@/lib/api/errors";
import { useGetWeekSchedule, useGetWeekValidation } from "../hooks";
import { addDays, branchStaff, mondayOf, weekStatus } from "../utils/week";
import { indexWarnings } from "../utils/warnings";
import { HoursFooter } from "./hours-footer";
import { RegistrationGrid } from "./registration-grid";
import { RosterGrid } from "./roster-grid";
import { WarningsPanel } from "./warnings-panel";
import { OpenWeekButton, WeekHeader, WeekStatusChip, weekRangeLabel } from "./week-header";

type Tab = "lich" | "dang-ky";

/**
 * Manager week screen (`/rosters`): branch tabs × week navigator, tabs Lịch /
 * Đăng ký, all from GET /schedules/weeks/:weekStart. Branch, week and tab live
 * in the URL so reloads and shared links keep the view.
 */
export function WeekScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { ability } = useAbility();
  const {
    data: allBranches,
    isLoading: loadingBranches,
    error: branchesError,
    refetch: refetchBranches,
  } = useGetBranches();
  const employeesQuery = useGetEmployees();

  // Every branch for Admin; only the ones this Manager plans.
  const branches = useMemo(() => {
    if (!allBranches) return undefined;
    const ids = allowedBranchIds(ability, "generate", "master-shifts");
    return allBranches.filter((b) => ids === null || ids.includes(b.id));
  }, [ability, allBranches]);

  const thisMonday = mondayOf(toDateOnlyString(new Date()));
  const weekParam = params.get("week");
  // A malformed date (e.g. 2026-13-45) would make mondayOf throw; fall back.
  const weekStart =
    weekParam && /^\d{4}-\d{2}-\d{2}$/.test(weekParam) && !isNaN(Date.parse(weekParam))
      ? mondayOf(weekParam)
      : thisMonday;
  const tab: Tab = params.get("tab") === "dang-ky" ? "dang-ky" : "lich";
  const branchParam = Number(params.get("branchId"));
  const branchId =
    branches?.find((b) => b.id === branchParam)?.id ?? branches?.[0]?.id ?? 0;

  const setParams = useCallback(
    (patch: Record<string, string | number>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) next.set(k, String(v));
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [params, pathname, router]
  );

  const perms = {
    canOpen: ability.can("generate", "master-shifts"),
    canPublish: ability.can("publish", "master-shifts"),
    canAssign: ability.can("create", "assignments"),
    canUnassign: ability.can("delete", "assignments"),
    canSetWindow: ability.can("update", "assignments"),
    canCloseDay: ability.can("update", "master-shifts"),
    canCloseKhung: ability.can("update", "sub-shifts"),
  };

  if (!loadingBranches && branches && branches.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-8 text-center">
        <Calendar className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
        <h3 className="mb-2 text-lg font-medium">Chưa có chi nhánh</h3>
        <p className="text-muted-foreground">Bạn chưa được gán chi nhánh nào.</p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold">Lịch làm việc</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Tuần trước"
            onClick={() => setParams({ week: addDays(weekStart, -7) })}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={() => setParams({ week: thisMonday })}>
            Tuần này
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Tuần sau"
            onClick={() => setParams({ week: addDays(weekStart, 7) })}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="px-1 text-sm font-medium tabular-nums">{weekRangeLabel(weekStart)}</span>
          <Button variant="outline" className="gap-1" asChild>
            <Link href={branchId ? `/shifts?branchId=${branchId}` : "/shifts"}>
              <Settings className="h-4 w-4" />
              Quản lý loại ca
            </Link>
          </Button>
        </div>
      </div>

      {branchesError ? (
        <LoadError
          message={apiMessage(branchesError, "Không tải được danh sách chi nhánh.")}
          onRetry={() => refetchBranches()}
        />
      ) : !branches ? (
        <Skeleton className="h-9 w-full" />
      ) : (
        <Tabs value={String(branchId)} onValueChange={(v) => setParams({ branchId: v })}>
          <div className="overflow-x-auto">
            <TabsList>
              {branches.map((b) => (
                <TabsTrigger key={b.id} value={String(b.id)}>
                  {b.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
      )}

      {branchId > 0 && (
        <WeekBody
          key={`${branchId}-${weekStart}`}
          branchId={branchId}
          weekStart={weekStart}
          tab={tab}
          onTab={(t) => setParams({ tab: t })}
          staff={branchStaff(employeesQuery.data, branchId, weekStart)}
          staffState={{
            loading: employeesQuery.isLoading,
            error: employeesQuery.error,
            retry: () => employeesQuery.refetch(),
          }}
          perms={perms}
        />
      )}
    </div>
  );
}

function WeekBody({
  branchId,
  weekStart,
  tab,
  onTab,
  staff,
  staffState,
  perms,
}: {
  branchId: number;
  weekStart: string;
  tab: Tab;
  onTab: (t: Tab) => void;
  staff: ReturnType<typeof branchStaff>;
  /** The employee list feeds the Đăng ký rows and the picker's "Chưa đăng ký". */
  staffState: { loading: boolean; error: unknown; retry: () => void };
  perms: {
    canOpen: boolean;
    canPublish: boolean;
    canAssign: boolean;
    canUnassign: boolean;
    canSetWindow: boolean;
    canCloseDay: boolean;
    canCloseKhung: boolean;
  };
}) {
  const { data: week, isLoading, error, refetch, isFetching } = useGetWeekSchedule(branchId, weekStart);
  // A separate query: a failed validation never hides the grid (design D1).
  const validation = useGetWeekValidation(branchId, weekStart, (week?.days.length ?? 0) > 0);
  // After a failed refetch React Query keeps the old data: show nothing
  // rather than stale markers (design D2/D6).
  const warningsData = validation.error ? undefined : validation.data;
  const warningIndex = useMemo(
    () => (warningsData ? indexWarnings(warningsData) : undefined),
    [warningsData]
  );

  if (isLoading || staffState.loading) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (error || !week) {
    return (
      <LoadError
        message={apiMessage(error, "Không tải được lịch tuần.")}
        onRetry={() => refetch()}
        disabled={isFetching}
      />
    );
  }

  // Without the staff list the Đăng ký tab would claim the branch is empty
  // and the picker would drop "Chưa đăng ký" - show the error instead.
  if (staffState.error) {
    return (
      <LoadError
        message={apiMessage(staffState.error, "Không tải được danh sách nhân viên.")}
        onRetry={staffState.retry}
      />
    );
  }

  const status = weekStatus(week);
  const days = [...week.days].sort((a, b) => a.workDate.localeCompare(b.workDate));

  if (status === "NOT_OPENED") {
    return (
      <div className="space-y-4">
        <WeekStatusChip status={status} />
        <div className="rounded-lg border bg-card p-8 text-center">
          <CalendarX2 className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="mb-4 text-muted-foreground">Tuần này chưa mở đăng ký.</p>
          {perms.canOpen && <OpenWeekButton branchId={branchId} weekStart={weekStart} />}
        </div>
      </div>
    );
  }

  const anyPublished = days.some((d) => d.publishedAt);

  return (
    <div className="space-y-4">
      <WeekHeader
        branchId={branchId}
        weekStart={weekStart}
        week={week}
        status={status}
        canOpen={perms.canOpen}
        canPublish={perms.canPublish}
        warningCount={warningsData?.length}
      />
      <Tabs value={tab} onValueChange={(v) => onTab(v as Tab)}>
        <TabsList>
          <TabsTrigger value="lich">Lịch</TabsTrigger>
          <TabsTrigger value="dang-ky">Đăng ký</TabsTrigger>
        </TabsList>
        <TabsContent value="lich" className="space-y-4">
          {anyPublished && (
            <Alert className="border-amber-200 bg-amber-50 text-amber-900">
              <AlertTriangle />
              <AlertDescription className="text-amber-900">
                Lịch đã chốt — thay đổi sẽ hiện ngay cho nhân viên
              </AlertDescription>
            </Alert>
          )}
          {/* Panel above the grid on a phone, a right column from lg (design D3). */}
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
            <div className="min-w-0 space-y-4 lg:order-first">
              <RosterGrid days={days} staff={staff} perms={perms} warnings={warningIndex} />
              <HoursFooter days={days} />
            </div>
            <div className="order-first lg:order-last">
              <WarningsPanel
                warnings={warningsData}
                loading={validation.isLoading}
                error={!!validation.error}
                onRetry={() => validation.refetch()}
                retrying={validation.isFetching}
              />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="dang-ky">
          <RegistrationGrid days={days} staff={staff} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function apiMessage(error: unknown, fallback: string) {
  const message = (error as AxiosError | null)?.response?.data as ValidationErrorBody | undefined;
  const text = message?.message;
  if (Array.isArray(text)) return text.join(", ");
  return text || fallback;
}

function LoadError({
  message,
  onRetry,
  disabled,
}: {
  message: string;
  onRetry: () => void;
  disabled?: boolean;
}) {
  return (
    <Alert variant="destructive">
      <AlertTriangle />
      <AlertDescription className="flex flex-wrap items-center gap-3">
        <span>{message}</span>
        <Button size="sm" variant="outline" onClick={onRetry} disabled={disabled}>
          Thử lại
        </Button>
      </AlertDescription>
    </Alert>
  );
}
