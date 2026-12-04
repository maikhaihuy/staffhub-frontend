"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/** Retired spec-03 list: registrations now live in the week screen's Đăng ký tab. */
function Redirect() {
  const router = useRouter();
  const params = useSearchParams();
  useEffect(() => {
    const next = new URLSearchParams({ tab: "dang-ky" });
    const branchId = params.get("branchId");
    if (branchId) next.set("branchId", branchId);
    router.replace(`/rosters?${next.toString()}`);
  }, [params, router]);
  return null;
}

export default function AvailabilitiesRedirect() {
  return (
    <Suspense fallback={null}>
      <Redirect />
    </Suspense>
  );
}
