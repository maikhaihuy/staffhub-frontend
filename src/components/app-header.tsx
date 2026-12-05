"use client";

import { usePathname } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { findRouteByPrefix } from "@/lib/utils/routeHelpers";

/**
 * Top bar of every dashboard page (issue #36). The menu button opens the
 * sidebar as a sheet below 768px - the only way to change page on a phone -
 * and collapses it to icons on desktop.
 */
export function AppHeader() {
  const pathname = usePathname() ?? "";
  const route = findRouteByPrefix(pathname);

  return (
    <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-b bg-background px-4">
      <SidebarTrigger aria-label="Mở menu" className="-ml-1 size-10 md:size-7" />
      {/* Not an h1: pages carry their own heading. */}
      {route && <span className="truncate text-sm font-medium">{route.name}</span>}
    </header>
  );
}
