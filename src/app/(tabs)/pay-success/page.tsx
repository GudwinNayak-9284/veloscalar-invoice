"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";

export default function PaySuccessPage() {
  const mockRef = "TXN-DEMO-4821";

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-gradient-to-b from-bg-primary via-bg-secondary to-bg-primary p-4 text-center sm:p-6">
      <div className="max-w-md w-full ledger-card p-8 border border-ink space-y-6 animate-scale-in">
        {/* Animated Checkmark Icon container */}
        <div className="flex justify-center">
          <div className="h-20 w-20 rounded-full bg-ledger-tint/20 border border-success/30 flex items-center justify-center text-ledger animate-pulse relative">
            <svg
              className="h-12 w-12 stroke-current"
              viewBox="0 0 52 52"
              fill="none"
            >
              <circle
                className="opacity-20"
                cx="26"
                cy="26"
                r="25"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="check-animate"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="4"
                d="M14 27l8 8 16-16"
              />
            </svg>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold tracking-tight text-ink">
            Bill Payment Settled
          </h1>
          <p className="text-xs text-ink-soft">
            Your transaction has been dispatched successfully. The vendor ledger is updated in real time.
          </p>
        </div>

        {/* Transaction Summary Box */}
        <div className="p-4 rounded-lg bg-paper/60 border border-rule text-left space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-text-muted">Settlement Status</span>
            <span className="font-semibold text-ledger flex items-center gap-1">
              Confirmed
            </span>
          </div>

          <div className="flex justify-between items-center text-xs pt-2 border-t border-rule/40">
            <span className="text-text-muted">Transaction ID</span>
            <span className="font-mono text-ink font-semibold">{mockRef}</span>
          </div>

          <div className="flex justify-between items-center text-xs pt-2 border-t border-rule/40">
            <span className="text-text-muted">Payment Channel</span>
            <span className="font-semibold text-ink">Instant UPI</span>
          </div>
        </div>

        {/* Quick Back Actions */}
        <div className="flex flex-col gap-3 border-t border-rule pt-4 sm:flex-row sm:gap-4">
          <Link
            href="/bills"
            className="flex-1 py-2.5 rounded-lg bg-ledger text-white font-semibold text-xs hover:bg-ledger-dark flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            All Bills <ChevronRight size={14} />
          </Link>
          <Link
            href="/home"
            className="flex-1 py-2.5 rounded-lg bg-paper border border-rule text-ink font-semibold text-xs hover:bg-paper-raised flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            Dashboard <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
