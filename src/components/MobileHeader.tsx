"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRole, useAppSelector } from "@/lib/store/hooks";
import { selectUnreadCount } from "@/lib/store/slices/notificationsSlice";
import { Bell } from "lucide-react";
import clsx from "clsx";

export default function MobileHeader() {
  const pathname = usePathname();
  const role = useRole();
  const unreadCount = useAppSelector((state) =>
    role ? selectUnreadCount(role)(state) : 0
  );

  if (!role) return null;

  const alertsHref = role === "organization" ? "/notifications" : "/alerts";
  const isActive = pathname === alertsHref;

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between bg-paper-raised border-b-2 border-ink px-4 py-3 md:hidden shadow-sm no-print">
      <Link href="/home" className="flex items-center gap-2 cursor-pointer">
        <div className="flex h-7 w-7 items-center justify-center rounded border-2 border-ink bg-ledger text-xs font-bold text-paper-raised shadow-[1px_1px_0px_0px_var(--ink)]">
          VS
        </div>
        <span className="truncate font-display text-lg font-bold tracking-tight text-ink">
          Veloscalar
        </span>
      </Link>

      <Link
        href={alertsHref}
        className={clsx(
          "relative p-2 rounded transition-colors cursor-pointer border-2",
          isActive
            ? "bg-ledger-tint/80 border-ledger text-ledger shadow-[1px_1px_0px_0px_var(--ledger)]"
            : "border-rule bg-paper text-ink hover:bg-ledger-tint/50"
        )}
        aria-label="Alerts"
      >
        <Bell size={20} strokeWidth={isActive ? 2.5 : 2} />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-ink bg-stamp-red text-[9px] font-bold text-paper-raised">
            {unreadCount}
          </span>
        )}
      </Link>
    </header>
  );
}
