"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import clsx from "clsx";
import {
  AlarmClock,
  ArrowDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  FileText,
  Filter,
  MoreVertical,
  Plus,
  Search,
  Send,
  WalletCards,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import StatusStamp from "@/components/StatusStamp";
import { total } from "@/lib/calculations";
import { formatCurrency, formatDate } from "@/lib/format";
import { useAppSelector } from "@/lib/store/hooks";
import { selectAllInvoices } from "@/lib/store/slices/invoiceSlice";
import { effectiveStatus, type EffectiveStatus, type Invoice } from "@/lib/types";

type StatusFilter = EffectiveStatus | "all";

type InvoiceRow = {
  invoice: Invoice;
  status: EffectiveStatus;
  amount: number;
};

function daysBetween(from: Date, to: Date) {
  const start = new Date(from);
  const end = new Date(to);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.ceil((end.getTime() - start.getTime()) / 86400000);
}

function dueMeta(invoice: Invoice, status: EffectiveStatus) {
  const dueDate = new Date(`${invoice.dueDate}T00:00:00`);
  const delta = daysBetween(new Date(), dueDate);

  if (status === "paid") {
    return {
      helper: `Paid on ${formatDate(invoice.updatedAt.slice(0, 10))}`,
      tone: "text-ledger",
    };
  }

  if (status === "overdue") {
    return {
      helper: `${Math.abs(delta)} ${Math.abs(delta) === 1 ? "day" : "days"} overdue`,
      tone: "text-stamp-red",
    };
  }

  if (status === "draft") {
    return {
      helper: delta >= 0 ? `${delta} ${delta === 1 ? "day" : "days"} left` : "Past draft due",
      tone: "text-ink-soft",
    };
  }

  return {
    helper: delta >= 0 ? `${delta} ${delta === 1 ? "day" : "days"} left` : "Due today",
    tone: delta < 0 ? "text-stamp-red" : "text-ink-soft",
  };
}

function CountBadge({
  active,
  children,
}: {
  active: boolean;
  children: number;
}) {
  return (
    <span
      className={clsx(
        "shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-bold sm:px-2 sm:text-xs",
        active ? "bg-ledger text-white" : "bg-paper text-ink-soft"
      )}
    >
      {children}
    </span>
  );
}

function InvoiceMetricCard({
  label,
  value,
  icon: Icon,
  accent,
  trend,
  trendTone,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  accent: "ledger" | "brass" | "stamp-red" | "slate";
  trend: string;
  trendTone: "up" | "down" | "neutral";
}) {
  return (
    <div className="rounded-xl border border-rule bg-white p-3 shadow-[0_10px_28px_rgba(31,42,36,0.06)] sm:p-5">
      <div className="flex items-start gap-3 sm:gap-4">
        <div
          className={clsx(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12",
            accent === "ledger" && "bg-ledger-tint text-ledger",
            accent === "brass" && "bg-brass-tint text-brass",
            accent === "stamp-red" && "bg-stamp-red-tint text-stamp-red",
            accent === "slate" && "bg-paper text-ink-soft"
          )}
        >
          <Icon size={22} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-soft sm:text-sm">{label}</p>
          <p className="mt-1 text-2xl font-bold leading-none text-ink sm:mt-2 sm:text-3xl">
            {value}
          </p>
        </div>
      </div>
      <div
        className={clsx(
          "mt-4 flex items-center gap-1.5 text-[11px] sm:mt-5 sm:gap-2 sm:text-sm",
          trendTone === "up" && "text-ledger",
          trendTone === "down" && "text-stamp-red",
          trendTone === "neutral" && "text-ink-soft"
        )}
      >
        <ArrowDown
          size={14}
          className={clsx(trendTone === "up" && "rotate-180")}
        />
        <span className="font-bold">{trend}</span>
        <span className="hidden text-ink-soft min-[380px]:inline">
          from last month
        </span>
      </div>
    </div>
  );
}

export default function InvoicesListPage() {
  const invoices = useAppSelector(selectAllInvoices);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const rows = useMemo<InvoiceRow[]>(
    () =>
      invoices
        .map((invoice) => ({
          invoice,
          status: effectiveStatus(invoice),
          amount: total(invoice.items, invoice.taxRate),
        }))
        .sort(
          (a, b) =>
            new Date(b.invoice.issueDate).getTime() -
            new Date(a.invoice.issueDate).getTime()
        ),
    [invoices]
  );

  const counts = useMemo(() => {
    const next: Record<StatusFilter, number> = {
      all: rows.length,
      draft: 0,
      sent: 0,
      overdue: 0,
      paid: 0,
    };

    rows.forEach((row) => {
      next[row.status] += 1;
    });

    return next;
  }, [rows]);

  const filteredRows = useMemo(() => {
    const needle = search.trim().toLowerCase();

    return rows.filter(({ invoice, status, amount }) => {
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      const matchesSearch =
        needle.length === 0 ||
        invoice.number.toLowerCase().includes(needle) ||
        invoice.billTo.name.toLowerCase().includes(needle) ||
        String(amount).includes(needle);

      return matchesStatus && matchesSearch;
    });
  }, [rows, search, statusFilter]);

  const chips: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "draft", label: "Draft" },
    { key: "sent", label: "Sent" },
    { key: "overdue", label: "Overdue" },
    { key: "paid", label: "Paid" },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-4 p-3 pb-28 sm:space-y-6 sm:p-6 md:p-8">
      <div className="flex flex-col justify-between gap-3 sm:gap-4 lg:flex-row lg:items-start">
        <div>
          <h1 className="text-2xl font-bold leading-tight text-ink sm:text-3xl">
            Ledger Statements
          </h1>
          <p className="mt-1 text-sm leading-5 text-ink-soft sm:mt-2">
            Manage and track your operational billing pipelines.
          </p>
        </div>
        <Link
          href="/invoices/new"
          className="flex w-full items-center justify-center overflow-hidden rounded-lg bg-ledger text-sm font-bold text-white shadow-[0_12px_24px_rgba(31,90,61,0.20)] transition-colors hover:bg-ledger-dark sm:w-auto"
        >
          <span className="flex items-center gap-2 px-5 py-3.5">
            <Plus size={18} />
            Create Invoice
          </span>
          <span className="flex self-stretch border-l border-white/20 px-3">
            <ChevronDown size={18} className="m-auto" />
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
        <InvoiceMetricCard
          label="Total Invoices"
          value={counts.all}
          icon={WalletCards}
          accent="ledger"
          trend="12.5%"
          trendTone="up"
        />
        <InvoiceMetricCard
          label="Sent"
          value={counts.sent}
          icon={Send}
          accent="brass"
          trend="8.3%"
          trendTone="up"
        />
        <InvoiceMetricCard
          label="Overdue"
          value={counts.overdue}
          icon={AlarmClock}
          accent="stamp-red"
          trend="21.4%"
          trendTone="down"
        />
        <InvoiceMetricCard
          label="Paid"
          value={counts.paid}
          icon={CircleCheck}
          accent="ledger"
          trend="16.7%"
          trendTone="up"
        />
        <InvoiceMetricCard
          label="Draft"
          value={counts.draft}
          icon={FileText}
          accent="slate"
          trend="0%"
          trendTone="neutral"
        />
      </div>

      <div className="grid min-w-0 gap-3 sm:gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)]">
        <div className="min-w-0 overflow-hidden rounded-xl border border-rule bg-white p-3 shadow-[0_10px_28px_rgba(31,42,36,0.05)] sm:p-4">
          <div className="grid grid-cols-[minmax(0,1fr)_2.75rem] gap-2 sm:gap-3">
            <label className="flex min-w-0 items-center gap-2 rounded-lg border border-rule bg-white px-3 py-2.5 text-ink-soft sm:gap-3 sm:px-3.5">
              <Search size={18} className="shrink-0" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search invoices..."
                className="min-w-0 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft"
              />
            </label>
            <button
              type="button"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-rule bg-white text-ink-soft transition-colors hover:bg-paper hover:text-ink"
              aria-label="Filter invoices"
            >
              <Filter size={18} />
            </button>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-rule bg-white p-3 shadow-[0_10px_28px_rgba(31,42,36,0.05)] sm:p-4">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid min-w-0 grid-cols-2 gap-2 min-[380px]:grid-cols-3 sm:flex sm:flex-wrap">
              {chips.map((chip) => {
                const active = statusFilter === chip.key;

                return (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => setStatusFilter(chip.key)}
                    className={clsx(
                      "flex min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-bold transition-colors min-[380px]:text-sm sm:shrink-0 sm:gap-2 sm:px-4",
                      active
                        ? "border-ledger-tint bg-ledger-tint text-ink"
                        : "border-rule bg-white text-ink hover:bg-paper"
                    )}
                  >
                    {chip.label}
                    <CountBadge active={active}>{counts[chip.key]}</CountBadge>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-rule bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-paper sm:w-auto"
            >
              More filters
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-rule bg-white shadow-[0_10px_28px_rgba(31,42,36,0.06)]">
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-rule bg-white text-xs font-bold text-ink-soft">
                <th className="px-6 py-4">
                  <span className="inline-flex items-center gap-1">
                    Invoice # <ArrowDown size={12} />
                  </span>
                </th>
                <th className="px-6 py-4">Client</th>
                <th className="px-6 py-4">Issued</th>
                <th className="px-6 py-4">
                  <span className="inline-flex items-center gap-1">
                    Due <ArrowDown size={12} />
                  </span>
                </th>
                <th className="px-6 py-4 text-right">
                  <span className="inline-flex items-center gap-1">
                    Amount <ArrowDown size={12} />
                  </span>
                </th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map(({ invoice, status, amount }) => {
                const due = dueMeta(invoice, status);

                return (
                  <tr
                    key={invoice.id}
                    className="border-b border-rule last:border-b-0 hover:bg-paper/50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ledger-tint text-ledger">
                          <FileText size={18} />
                        </span>
                        <Link
                          href={`/invoices/${invoice.id}`}
                          className="font-bold text-ledger hover:text-ledger-dark"
                        >
                          {invoice.number}
                        </Link>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-ink">
                      {invoice.billTo.name || "Untitled client"}
                    </td>
                    <td className="px-6 py-4 text-ink-soft">
                      {formatDate(invoice.issueDate)}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-ink-soft">
                        {formatDate(invoice.dueDate)}
                      </p>
                      <p className={clsx("mt-1 text-xs font-semibold", due.tone)}>
                        {due.helper}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-ink">
                      {formatCurrency(amount)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusStamp status={status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/invoices/${invoice.id}`}
                          className="rounded-lg border border-rule bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-paper"
                        >
                          Details
                        </Link>
                        <button
                          type="button"
                          className="text-ink-soft transition-colors hover:text-ink"
                          aria-label={`More actions for ${invoice.number}`}
                        >
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-rule lg:hidden">
          {filteredRows.map(({ invoice, status, amount }) => {
            const due = dueMeta(invoice, status);

            return (
              <Link
                key={invoice.id}
                href={`/invoices/${invoice.id}`}
                className="block p-3 transition-colors hover:bg-paper sm:p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ledger-tint text-ledger">
                      <FileText size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-ledger">{invoice.number}</p>
                      <p className="mt-1 truncate text-sm text-ink">
                        {invoice.billTo.name || "Untitled client"}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0">
                    <StatusStamp status={status} />
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 text-sm min-[380px]:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-ink-soft">Issued</p>
                    <p className="mt-1 text-ink">{formatDate(invoice.issueDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-ink-soft">Due</p>
                    <p className="mt-1 text-ink">{formatDate(invoice.dueDate)}</p>
                    <p className={clsx("mt-1 text-xs font-semibold", due.tone)}>
                      {due.helper}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-rule pt-3">
                  <span className="text-xs font-semibold text-ink-soft">
                    Amount
                  </span>
                  <span className="text-base font-bold text-ink">
                    {formatCurrency(amount)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {filteredRows.length === 0 && (
          <div className="p-12 text-center text-sm font-medium text-ink-soft">
            No invoices match your search or filter.
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-rule px-3 py-4 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <span>
            Showing {filteredRows.length === 0 ? 0 : 1} to {filteredRows.length} of{" "}
            {filteredRows.length} invoices
          </span>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-rule bg-white text-ink-soft"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-ledger bg-ledger-tint text-sm font-bold text-ledger"
            >
              1
            </button>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-rule bg-white text-ink-soft"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-rule bg-white px-3 font-medium text-ink min-[420px]:flex-none sm:px-4"
            >
              10 / page
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
