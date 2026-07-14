"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRole } from "@/lib/store/hooks";
import { Home, FileText, Users, BarChart3, User } from "lucide-react";
import clsx from "clsx";

export default function BottomTabBar() {
  const pathname = usePathname();
  const role = useRole();

  if (!role) return null;

  const orgTabs = [
    { href: "/home", label: "Home", icon: Home },
    { href: "/invoices", label: "Invoices", icon: FileText },
    { href: "/customers", label: "Customers", icon: Users },
    { href: "/reports", label: "Reports", icon: BarChart3 },
    { href: "/settings", label: "Profile", icon: User },
  ];

  const clientTabs = [
    { href: "/home", label: "Home", icon: Home },
    { href: "/bills", label: "Bills", icon: FileText },
    { href: "/client-settings", label: "Profile", icon: User },
  ];

  const tabs = role === "organization" ? orgTabs : clientTabs;

  return (
    <div className="tab-bar md:hidden flex justify-around items-center px-1 pt-2">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = pathname === tab.href || (tab.href !== "/home" && pathname.startsWith(tab.href));

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={clsx(
              "flex flex-col items-center justify-center gap-1 flex-1 relative py-1 transition-colors cursor-pointer",
              isActive ? "text-ledger" : "text-ink-soft hover:text-ink"
            )}
            >
              <div className="relative">
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              </div>
            <span className="text-[9px] font-bold tracking-wide">
              {tab.label}
            </span>
            {isActive && (
              <span className="absolute bottom-0 w-1.5 h-1.5 bg-ledger rounded-full animate-fade-in" />
            )}
          </Link>
        );
      })}
    </div>
  );
}
