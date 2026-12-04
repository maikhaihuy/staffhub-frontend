"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/features/auth/context/AuthContext";

/** Nav entry "Đăng ký ca": open the signed-in employee's own registration page. */
export default function MyAvailabilitiesIndex() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const employeeId = user?.employeeId;

  useEffect(() => {
    if (employeeId) router.replace(`/my-availabilities/${employeeId}`);
  }, [employeeId, router]);

  if (!isLoading && user && !employeeId) {
    return (
      <div className="rounded-lg border bg-card p-8 text-center text-muted-foreground">
        Tài khoản của bạn chưa gắn với nhân viên nào nên chưa đăng ký ca được.
      </div>
    );
  }
  return (
    <div className="flex justify-center py-12">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}
