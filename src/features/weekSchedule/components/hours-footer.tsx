import { WeekDay } from "../types";
import { formatHours, weeklyHours } from "../utils/week";

/** Planned hours per employee this week (window or whole khung), to balance hours by eye (QĐ-20). */
export function HoursFooter({ days }: { days: WeekDay[] }) {
  const rows = weeklyHours(days);
  if (rows.length === 0) return null;
  return (
    <div className="rounded-lg border p-3">
      <h3 className="mb-2 text-sm font-semibold">Giờ trong tuần</h3>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {rows.map((r) => (
          <li key={r.employeeId}>
            {r.name} · <span className="font-medium tabular-nums">{formatHours(r.hours)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
