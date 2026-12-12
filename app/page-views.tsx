"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { api } from "./auth";

// Counts one view per page change for the admin console's statistics. Only the path is sent:
// no token, cookie or visitor id (개인정보처리방침 1항). The Worker ignores pages it does not count.
export default function PageViews() {
  const pathname = usePathname();
  useEffect(() => {
    if (!api) return;
    fetch(`${api}/api/views`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);
  return null;
}
