import { Fragment } from "react";
import { cn } from "@/lib/utils/cn";
import { Employee } from "@/features/employee/types";
import { WeekDay } from "../types";
import { activeAvailabilities, dayShortLabel, formatWindow, khungColumns } from "../utils/week";

/**
 * Tab Đăng ký (read-only): every active staff member of the branch A→Z
 * (brief Q5) × (day × khung). `x` = whole khung, `10-12` = custom window.
 */
export function RegistrationGrid({ days, staff }: { days: WeekDay[]; staff: Employee[] }) {
  if (staff.length === 0) {
    return (
      <div className="rounded-lg border p-8 text-center text-muted-foreground">
        Chi nhánh chưa có nhân viên.
      </div>
    );
  }
  const columns = khungColumns(days);

  const cell = (day: WeekDay, title: string, employeeId: number) => {
    if (day.isClosed) return { text: "Đóng cửa", closed: true };
    const khung = day.subShifts.find((k) => k.title === title);
    if (!khung) return { text: "—", closed: false };
    if (khung.isClosed) return { text: "Nghỉ", closed: true };
    const a = activeAvailabilities(khung).find((x) => x.employeeId === employeeId);
    return { text: a ? formatWindow(a) : "", closed: false };
  };

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b bg-muted/40">
            <th rowSpan={2} className="sticky left-0 z-10 min-w-28 bg-muted p-2 text-left font-medium">
              Nhân viên
            </th>
            {days.map((d) => (
              <th
                key={d.id}
                colSpan={columns.length}
                className="border-l p-1.5 text-center font-medium whitespace-nowrap"
              >
                {dayShortLabel(d.workDate)}
              </th>
            ))}
          </tr>
          <tr className="border-b bg-muted/40">
            {days.map((d) => (
              <Fragment key={d.id}>
                {columns.map((c, i) => (
                  <th
                    key={c.title}
                    className={cn("min-w-14 p-1 text-center text-xs font-normal text-muted-foreground", i === 0 && "border-l")}
                  >
                    {c.title}
                  </th>
                ))}
              </Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {staff.map((e) => (
            <tr key={e.id} className="border-b last:border-0">
              <th scope="row" className="sticky left-0 z-10 bg-background p-2 text-left font-medium whitespace-nowrap">
                {e.fullName}
              </th>
              {days.map((d) => (
                <Fragment key={d.id}>
                  {columns.map((c, i) => {
                    const { text, closed } = cell(d, c.title, e.id);
                    return (
                      <td
                        key={c.title}
                        className={cn(
                          "p-1 text-center tabular-nums",
                          i === 0 && "border-l",
                          closed && "bg-muted/70 text-xs text-muted-foreground"
                        )}
                      >
                        {text}
                      </td>
                    );
                  })}
                </Fragment>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
