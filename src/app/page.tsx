"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { BookText } from "lucide-react";
import { useIsAuthenticated, useIsOnboarded } from "@/lib/store/hooks";

export default function SplashPage() {
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();
  const isOnboarded = useIsOnboarded();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (isAuthenticated && isOnboarded) {
        router.replace("/home");
      } else if (isAuthenticated) {
        router.replace("/onboarding");
      } else {
        router.replace("/role");
      }
    }, 900);

    return () => window.clearTimeout(timer);
  }, [isAuthenticated, isOnboarded, router]);

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-paper px-6">
      <div className="ledger-bg absolute inset-0" />
      <div className="relative z-10 flex flex-col items-center gap-5 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-md border-2 border-ink bg-ledger text-paper-raised shadow-[4px_4px_0_var(--ink)]">
          <BookText size={38} strokeWidth={2.3} />
        </div>
        <div>
          <h1 className="font-display text-4xl text-ink">Veloscalar</h1>
          <p className="mt-2 text-sm font-semibold uppercase tracking-[0.22em] text-ink-soft">
            Ledger ready billing
          </p>
        </div>
        <div className="mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-rule">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-ledger" />
        </div>
      </div>
    </main>
  );
}
