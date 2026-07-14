"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  BarChart3,
  Bell,
  BookText,
  FileText,
  Home,
  ReceiptText,
  Settings,
  Users,
} from "lucide-react";
import { useRole } from "@/lib/store/hooks";
import type { Role } from "@/lib/types";

type NavItem = {
  href: string;
  label: string;
  icon: typeof Home;
};

const navByRole: Record<Role, NavItem[]> = {
  organization: [
    { href: "/home", label: "Home", icon: Home },
    { href: "/invoices", label: "Invoices", icon: FileText },
    { href: "/customers", label: "Customers", icon: Users },
    { href: "/reports", label: "Reports", icon: BarChart3 },
    { href: "/notifications", label: "Notifications", icon: Bell },
    { href: "/settings", label: "Profile", icon: Settings },
  ],
  client: [
    { href: "/home", label: "Home", icon: Home },
    { href: "/bills", label: "Bills", icon: ReceiptText },
    { href: "/alerts", label: "Alerts", icon: Bell },
    { href: "/client-settings", label: "Profile", icon: Settings },
  ],
};

export default function Sidebar() {
  const pathname = usePathname();
  const role = useRole();

  if (!role) return null;

  return (
    <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-rule bg-white md:flex md:flex-col">
      <div className="flex h-20 items-center border-b border-rule px-5">
        <Link href="/home" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ledger text-paper-raised shadow-[0_8px_18px_rgba(31,90,61,0.18)]">
            <BookText size={22} />
          </div>
          <div>
            <p className="font-display text-xl leading-none text-ink">
              Veloscalar
            </p>
            <p className="mt-1 small-label font-bold text-ink-soft">
              {role === "organization" ? "Organization" : "Client"} ledger
            </p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navByRole[role].map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/home" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-md px-3 py-3 text-sm leading-none transition-colors",
                active
                  ? "bg-ledger-tint font-bold text-ledger-dark"
                  : "font-semibold text-ink-soft hover:bg-paper hover:text-ink"
              )}
            >
              <Icon size={18} strokeWidth={active ? 2.5 : 2} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
