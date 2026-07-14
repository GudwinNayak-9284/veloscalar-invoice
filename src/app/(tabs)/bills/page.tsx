"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { ArrowRight, CalendarClock, Search } from "lucide-react";
import { formatCurrency, formatDate, formatTitleCase } from "@/lib/format";
import { useAppSelector, useCurrentUser } from "@/lib/store/hooks";
import { selectBillsForClient } from "@/lib/store/slices/billingSlice";
import type { BillStatus } from "@/lib/types";

const filters: { key: BillStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "overdue", label: "Overdue" },
  { key: "paid", label: "Paid" },
];

export default function BillsPage() {
  const user = useCurrentUser();
  const bills = useAppSelector((state) =>
    user ? selectBillsForClient(user.id)(state) : []
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<BillStatus | "all">("all");

  const filteredBills = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return bills.filter((bill) => {
      const matchesQuery =
        !needle ||
        bill.invoiceNumber.toLowerCase().includes(needle) ||
        bill.vendorName.toLowerCase().includes(needle);
      const matchesFilter = filter === "all" || bill.status === filter;

      return matchesQuery && matchesFilter;
    });
  }, [bills, filter, query]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6 md:p-8">
      <div className="border-b-2 border-ink pb-4">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-ledger">
          Client bills
        </p>
        <h1 className="mt-1 font-display text-3xl text-ink">
          Incoming billing ledger
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          Review, filter, and settle bills received from vendors.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search vendor or invoice number..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={clsx(
                "shrink-0 rounded border px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors",
                filter === item.key
                  ? "border-ledger bg-ledger-tint text-ledger-dark"
                  : "border-rule bg-paper-raised text-ink-soft hover:text-ink"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filteredBills.map((bill) => (
          <Link
            key={bill.id}
            href={`/bills/${bill.id}`}
            className="ledger-card grid gap-4 p-4 transition-colors hover:bg-ledger-tint/20 sm:grid-cols-[1fr_auto_auto] sm:items-center"
          >
            <div>
              <div className="flex items-center gap-2">
                <p className="font-mono text-sm font-bold text-ink">
                  {bill.invoiceNumber}
                </p>
                <span
                  className={clsx(
                    "rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                    bill.status === "paid" &&
                      "border-ledger bg-ledger-tint text-ledger",
                    bill.status === "pending" &&
                      "border-brass bg-brass-tint text-brass",
                    bill.status === "overdue" &&
                      "border-stamp-red bg-stamp-red-tint text-stamp-red"
                  )}
                >
                  {formatTitleCase(bill.status)}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-ink">
                {bill.vendorName}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
                <CalendarClock size={13} />
                Due {formatDate(bill.dueDate)}
              </p>
            </div>
            <p className="font-mono text-lg font-bold text-ink">
              {formatCurrency(bill.amount)}
            </p>
            <span className="flex items-center gap-1 text-xs font-bold text-ledger">
              Details <ArrowRight size={14} />
            </span>
          </Link>
        ))}

        {filteredBills.length === 0 && (
          <div className="ledger-card p-12 text-center text-sm text-ink-soft">
            No bills match this view.
          </div>
        )}
      </div>
    </div>
  );
}
