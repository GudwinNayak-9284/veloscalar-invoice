"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import {
  useIsAuthenticated,
  useIsOnboarded,
  useRole,
} from "@/lib/store/hooks";

const orgOnly = [
  "/invoices",
  "/customers",
  "/reports",
  "/notifications",
  "/settings",
];

const clientOnly = ["/bills", "/alerts", "/client-settings", "/pay-success"];

function startsWithAny(pathname: string, routes: string[]) {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useIsAuthenticated();
  const isOnboarded = useIsOnboarded();
  const role = useRole();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/role");
      return;
    }

    if (!isOnboarded) {
      router.replace("/onboarding");
      return;
    }

    if (role === "organization" && startsWithAny(pathname, clientOnly)) {
      router.replace("/home");
      return;
    }

    if (role === "client" && startsWithAny(pathname, orgOnly)) {
      router.replace("/home");
    }
  }, [isAuthenticated, isOnboarded, pathname, role, router]);

  if (!isAuthenticated || !isOnboarded || !role) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-paper text-sm font-semibold text-ink-soft">
        Loading Veloscalar...
      </main>
    );
  }

  return <AppShell>{children}</AppShell>;
}
