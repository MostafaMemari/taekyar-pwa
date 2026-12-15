"use client";

import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function AdminTabBar() {
  const pathname = usePathname();
  const inAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const isCurrentPage = pathname === "/admin";

  return (
    <nav className="coach-tabbar" aria-label="ناوبری مدیریت">
      <Link href="/admin" aria-current={isCurrentPage ? "page" : undefined} className={cn("coach-tab col-start-3", inAdmin && "is-active")}>
        <span className="coach-tab-ico">
          <ShieldCheck aria-hidden="true" />
        </span>
        <span>پنل مدیریت</span>
      </Link>
    </nav>
  );
}
