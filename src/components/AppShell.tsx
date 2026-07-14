"use client";

import type { ReactNode } from "react";
import BottomTabBar from "@/components/BottomTabBar";
import Header from "@/components/Header";
import MobileHeader from "@/components/MobileHeader";
import Sidebar from "@/components/Sidebar";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh bg-[#f6f8f5] text-ink">
      <div className="ledger-bg fixed inset-0 opacity-30" />
      <Sidebar />
      <div className="relative z-10 flex min-h-dvh flex-col md:pl-64">
        <MobileHeader />
        <Header />
        <main className="flex-1 pb-28 md:pb-0">{children}</main>
        <BottomTabBar />
      </div>
    </div>
  );
}
