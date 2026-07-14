"use client";

import React from "react";
import { usePathname } from "next/navigation";
import clsx from "clsx";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isRole = pathname.startsWith("/role");
  const maxWidth = pathname.startsWith("/onboarding")
    ? "max-w-3xl"
    : pathname.startsWith("/role")
      ? "max-w-4xl"
      : "max-w-md";

  return (
    <div
      className={clsx(
        "relative flex min-h-[100dvh] flex-1 flex-col items-center p-4 sm:p-6",
        isRole
          ? "justify-start bg-[#fbfbf8] sm:justify-center"
          : "justify-center bg-paper"
      )}
    >
      {!isRole && <div className="ledger-bg absolute inset-0 z-[0]" />}
      <div className={`w-full ${maxWidth} z-10 animate-slide-up`}>
        {isRole ? children : <div className="ledger-card p-5 sm:p-8">{children}</div>}
      </div>
    </div>
  );
}
