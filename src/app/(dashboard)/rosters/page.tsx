"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { RequireAbility } from "@/components/require-ability";
import { WeekScreen } from "@/features/weekSchedule/components/week-screen";

// Gates on `generate master-shifts`: the permission GET /schedules/weeks itself
// requires (write action, so Staff - who read every scheduling subject - never
// see it).
export default function RostersPage() {
  return (
    <RequireAbility action="generate" subject="master-shifts">
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        }
      >
        <WeekScreen />
      </Suspense>
    </RequireAbility>
  );
}
