"use client";

import React, { useMemo } from "react";
import { useAppSelector } from "@/lib/store/hooks";
import { selectAllInvoices } from "@/lib/store/slices/invoiceSlice";
import { total } from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import { effectiveStatus } from "@/lib/types";
import { BarChart3, Award } from "lucide-react";
import clsx from "clsx";

export default function ReportsPage() {
  const invoices = useAppSelector(selectAllInvoices);

  // 1. Calculations
  const stats = useMemo(() => {
    let totalRevenue = 0;
    let totalPaid = 0;
    let totalOutstanding = 0;
    let totalOverdue = 0;

    invoices.forEach((inv) => {
      const invTotal = total(inv.items, inv.taxRate);
      const status = effectiveStatus(inv);

      totalRevenue += invTotal;
      if (status === "paid") {
        totalPaid += invTotal;
      } else if (status === "sent") {
        totalOutstanding += invTotal;
      } else if (status === "overdue") {
        totalOverdue += invTotal;
      }
    });

    return { totalRevenue, totalPaid, totalOutstanding, totalOverdue };
  }, [invoices]);

  // 2. Compute Revenue by Customer
  const customerShare = useMemo(() => {
    const map: Record<string, number> = {};
    invoices.forEach((inv) => {
      const invTotal = total(inv.items, inv.taxRate);
      map[inv.billTo.name] = (map[inv.billTo.name] || 0) + invTotal;
    });

    return Object.entries(map)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [invoices]);

  // 3. Compute Monthly Revenue (simulated by grouping invoices by issueDate month)
  const monthlyRevenue = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentYear = new Date().getFullYear();

    const data = months.map((m, idx) => ({ month: m, amount: 0, index: idx }));

    invoices.forEach((inv) => {
      const d = new Date(inv.issueDate);
      if (d.getFullYear() === currentYear) {
        const monthIdx = d.getMonth();
        data[monthIdx].amount += total(inv.items, inv.taxRate);
      }
    });

    const maxAmount = Math.max(...data.map((d) => d.amount), 1);

    return { data, maxAmount };
  }, [invoices]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 animate-fade-in sm:p-6 md:p-8">
      {/* Top Header */}
      <div className="border-b border-rule pb-4">
        <h1 className="text-xl font-bold tracking-tight text-ink">Financial Intelligence</h1>
        <p className="text-xs text-ink-soft mt-0.5">Real-time reports, cashflow analytics, and ledger statements.</p>
      </div>

      {/* Highlights bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ledger-card p-5 space-y-1">
          <span className="text-[10px] uppercase font-bold text-ink-soft">Gross Revenue</span>
          <p className="break-words font-mono text-lg font-bold text-ink sm:text-xl">{formatCurrency(stats.totalRevenue)}</p>
        </div>
        <div className="ledger-card p-5 space-y-1 border-l-4 border-l-success">
          <span className="text-[10px] uppercase font-bold text-ledger">Total Settled</span>
          <p className="break-words font-mono text-lg font-bold text-ink sm:text-xl">{formatCurrency(stats.totalPaid)}</p>
        </div>
        <div className="ledger-card p-5 space-y-1 border-l-4 border-l-warning">
          <span className="text-[10px] uppercase font-bold text-brass">Total Pending</span>
          <p className="break-words font-mono text-lg font-bold text-ink sm:text-xl">{formatCurrency(stats.totalOutstanding)}</p>
        </div>
        <div className="ledger-card p-5 space-y-1 border-l-4 border-l-danger">
          <span className="text-[10px] uppercase font-bold text-stamp-red">Total Overdue</span>
          <p className="break-words font-mono text-lg font-bold text-ink sm:text-xl">{formatCurrency(stats.totalOverdue)}</p>
        </div>
      </div>

      {/* Visual Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart card */}
        <div className="ledger-card p-6 lg:col-span-2 space-y-6">
          <h3 className="font-bold text-ink text-sm flex items-center gap-2 border-b border-rule pb-3">
            <BarChart3 size={16} className="text-ledger" /> Monthly Billing Volume ({new Date().getFullYear()})
          </h3>

          <div className="h-64 flex items-end justify-between gap-2.5 pt-4 px-2">
            {monthlyRevenue.data.map((d) => {
              const heightPct = (d.amount / monthlyRevenue.maxAmount) * 100;
              return (
                <div key={d.month} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  {/* Tooltip on hover */}
                  <span className="opacity-0 group-hover:opacity-100 bg-paper-raised border border-rule text-[9px] font-mono px-1.5 py-0.5 rounded transition-opacity absolute translate-y-[-28px] text-ink pointer-events-none shadow">
                    {formatCurrency(d.amount)}
                  </span>
                  {/* Bar */}
                  <div
                    className={clsx(
                      "w-full rounded-t transition-all duration-500",
                      d.amount > 0 ? "bg-ledger/80 hover:bg-ledger cursor-pointer shadow-[2px_2px_0px_0px_var(--ledger)]" : "bg-paper"
                    )}
                    style={{ height: d.amount > 0 ? `${Math.max(heightPct, 4)}%` : "2%" }}
                  />
                  {/* Month tag */}
                  <span className="text-[10px] text-ink-soft font-medium">{d.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Breakdown Share Card */}
        <div className="ledger-card p-6 space-y-6">
          <h3 className="font-bold text-ink text-sm flex items-center gap-2 border-b border-rule pb-3">
            <Award size={16} className="text-ledger" /> Top Customers Share
          </h3>

          <div className="space-y-4">
            {customerShare.length === 0 ? (
              <div className="py-12 text-center text-xs text-ink-soft">
                No customer statistics available.
              </div>
            ) : (
              customerShare.map((cust, idx) => {
                const pct = Math.round((cust.amount / (stats.totalRevenue || 1)) * 100);
                return (
                  <div key={cust.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-ink truncate">{cust.name}</span>
                      <span className="text-ink-soft font-mono">{pct}%</span>
                    </div>
                    <div className="w-full bg-paper h-2 rounded-full overflow-hidden">
                      <div
                        className={clsx(
                          "h-full rounded-full",
                          idx === 0 && "bg-ledger",
                          idx === 1 && "bg-indigo-400",
                          idx === 2 && "bg-purple-400",
                          idx === 3 && "bg-pink-400",
                          idx >= 4 && "bg-text-muted"
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
