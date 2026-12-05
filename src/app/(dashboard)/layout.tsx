import { AppHeader } from '@/components/app-header';
import { AppSidebar } from '@/components/app-sidebar';
import { AuthGuard } from '@/components/auth-guard';
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import type { ReactNode } from 'react';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <AppHeader />
          <main className="isolate grid min-w-0 grid-cols-1 flex-1 items-start gap-2 p-4 sm:px-6 sm:py-4 md:gap-4 bg-muted/40">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </AuthGuard>
  );
}
