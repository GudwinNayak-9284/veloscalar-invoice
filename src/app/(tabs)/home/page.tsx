"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  AlarmClock,
  ArrowRight,
  BarChart3,
  CircleCheck,
  Landmark,
  MoreVertical,
  Plus,
  ReceiptText,
  TrendingDown,
  TrendingUp,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import clsx from "clsx";
import StatCard from "@/components/StatCard";
import StatusStamp from "@/components/StatusStamp";
import { total } from "@/lib/calculations";
import { formatCurrency, formatDate, formatTitleCase } from "@/lib/format";
import {
  useAppSelector,
  useCurrentUser,
  useRole,
} from "@/lib/store/hooks";
import { selectBillsForClient } from "@/lib/store/slices/billingSlice";
import { selectAllInvoices } from "@/lib/store/slices/invoiceSlice";
import { effectiveStatus } from "@/lib/types";

export default function HomePage() {
  const role = useRole();

  return role === "client" ? <ClientDashboard /> : <OrganizationDashboard />;
}

function trimMetric(value: number) {
  return value
    .toFixed(value >= 10 ? 1 : 2)
    .replace(/\.0+$/, "")
    .replace(/(\.\d)0$/, "$1");
}

function formatCompactINR(amount: number) {
  const absolute = Math.abs(amount);

  if (absolute >= 10000000) {
    return `\u20B9${trimMetric(amount / 10000000)}Cr`;
  }

  if (absolute >= 100000) {
    return `\u20B9${trimMetric(amount / 100000)}L`;
  }

  if (absolute >= 1000) {
    return `\u20B9${trimMetric(amount / 1000)}K`;
  }

  return formatCurrency(amount);
}

function DashboardStatCard({
  label,
  value,
  icon: Icon,
  accent,
  trend,
  trendTone,
  note,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  accent: "ledger" | "brass" | "stamp-red";
  trend: string;
  trendTone: "up" | "down" | "neutral";
  note: string;
}) {
  const TrendIcon = trendTone === "down" ? TrendingDown : TrendingUp;

  return (
    <div className="rounded-lg border border-rule bg-white p-4 shadow-[0_10px_28px_rgba(31,42,36,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <div
          className={clsx(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
            accent === "ledger" && "bg-ledger-tint text-ledger",
            accent === "brass" && "bg-brass-tint text-brass",
            accent === "stamp-red" && "bg-stamp-red-tint text-stamp-red"
          )}
        >
          <Icon size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-ink-soft">{label}</p>
          <p className="mt-1 break-words text-2xl font-bold leading-none text-ink">
            {value}
          </p>
        </div>
      </div>
      <div
        className={clsx(
          "mt-4 flex items-center gap-1.5 text-[11px] font-semibold",
          trendTone === "up" && "text-ledger",
          trendTone === "down" && "text-stamp-red",
          trendTone === "neutral" && "text-ink-soft"
        )}
      >
        {trendTone === "neutral" ? (
          <span className="h-1.5 w-1.5 rounded-full bg-ink-soft" />
        ) : (
          <TrendIcon size={13} />
        )}
        <span>{trend}</span>
        <span className="font-medium text-ink-soft">{note}</span>
      </div>
    </div>
  );
}

function QuickAction({
  href,
  icon: Icon,
  title,
  description,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border border-transparent p-3 transition-colors hover:border-rule hover:bg-paper"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ledger-tint text-ledger">
        <Icon size={18} />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-bold text-ink">{title}</span>
        <span className="mt-0.5 block truncate text-xs text-ink-soft">
          {description}
        </span>
      </span>
    </Link>
  );
}

function OrganizationDashboard() {
  const invoices = useAppSelector(selectAllInvoices);

  const rows = useMemo(
    () =>
      invoices
        .map((invoice) => ({ invoice, status: effectiveStatus(invoice) }))
        .sort(
          (a, b) =>
            new Date(b.invoice.updatedAt).getTime() -
            new Date(a.invoice.updatedAt).getTime()
        ),
    [invoices]
  );

  const stats = useMemo(() => {
    return rows.reduce(
      (acc, row) => {
        const amount = total(row.invoice.items, row.invoice.taxRate);
        acc.totalRevenue += amount;

        if (row.status === "sent") acc.outstanding += amount;
        if (row.status === "overdue") acc.overdue += amount;

        const updatedAt = new Date(row.invoice.updatedAt);
        const now = new Date();
        if (
          row.status === "paid" &&
          updatedAt.getMonth() === now.getMonth() &&
          updatedAt.getFullYear() === now.getFullYear()
        ) {
          acc.paidThisMonth += amount;
        }

        return acc;
      },
      {
        totalRevenue: 0,
        outstanding: 0,
        overdue: 0,
        paidThisMonth: 0,
      }
    );
  }, [rows]);

  const monthly = useMemo(() => {
    const data = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - index));
      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleString("en", { month: "short" }),
        amount: 0,
      };
    });

    invoices.forEach((invoice) => {
      const date = new Date(invoice.issueDate);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const bucket = data.find((item) => item.key === key);
      if (bucket) {
        bucket.amount += total(invoice.items, invoice.taxRate);
      }
    });

    const max = Math.max(...data.map((item) => item.amount), 1);
    return { data, max };
  }, [invoices]);

  const recentRows = rows.slice(0, 5);
  const chartTicks = [1, 0.75, 0.5, 0.25, 0].map((ratio) =>
    formatCompactINR(monthly.max * ratio)
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 p-4 sm:p-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Link
            href="/customers"
            className="flex items-center justify-center gap-2 rounded-md border border-rule bg-white px-4 py-2.5 text-sm font-bold text-ink shadow-sm transition-colors hover:bg-paper"
          >
            <Users size={16} />
            Customers
          </Link>
          <Link
            href="/invoices/new"
            className="flex items-center justify-center gap-2 rounded-md bg-ledger px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(31,90,61,0.18)] transition-colors hover:bg-ledger-dark"
          >
            <Plus size={16} />
            New Invoice
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={Landmark}
          accent="ledger"
          trend="+14.2%"
          trendTone="up"
          note="from last month"
        />
        <DashboardStatCard
          label="Outstanding"
          value={formatCurrency(stats.outstanding)}
          icon={ReceiptText}
          accent="brass"
          trend="+8.6%"
          trendTone="up"
          note="from last month"
        />
        <DashboardStatCard
          label="Overdue"
          value={formatCurrency(stats.overdue)}
          icon={AlarmClock}
          accent="stamp-red"
          trend="+21.4%"
          trendTone="down"
          note="needs attention"
        />
        <DashboardStatCard
          label="Paid this month"
          value={formatCurrency(stats.paidThisMonth)}
          icon={CircleCheck}
          accent="ledger"
          trend="0%"
          trendTone="neutral"
          note="from last month"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="rounded-lg border border-rule bg-white p-5 shadow-[0_10px_28px_rgba(31,42,36,0.06)] lg:col-span-3">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-ink">Recent Invoices</h2>
            <Link
              href="/invoices"
              className="flex items-center gap-1 text-xs font-bold text-ledger hover:text-ledger-dark"
            >
              View all <ArrowRight size={13} />
            </Link>
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-rule text-[11px] font-bold text-ink-soft">
                  <th className="py-3 pr-3">Invoice</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3 text-right">Amount</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3" aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {recentRows.map(({ invoice, status }) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-rule/70 last:border-b-0"
                  >
                    <td className="py-3 pr-3">
                      <Link
                        href={`/invoices/${invoice.id}`}
                        className="font-bold text-ink hover:text-ledger"
                      >
                        {invoice.number}
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-ink">
                      {invoice.billTo.name || "Untitled client"}
                    </td>
                    <td className="px-3 py-3 text-ink-soft">
                      {formatDate(invoice.issueDate)}
                    </td>
                    <td className="px-3 py-3 text-right font-bold text-ink">
                      {formatCurrency(total(invoice.items, invoice.taxRate))}
                    </td>
                    <td className="px-3 py-3">
                      <StatusStamp status={status} />
                    </td>
                    <td className="py-3 pl-3 text-right text-ink-soft">
                      <MoreVertical size={16} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {recentRows.map(({ invoice, status }) => (
              <Link
                key={invoice.id}
                href={`/invoices/${invoice.id}`}
                className="block rounded-lg border border-rule bg-paper-raised p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {invoice.number}
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">
                      {invoice.billTo.name || "Untitled client"}
                    </p>
                  </div>
                  <StatusStamp status={status} />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-ink-soft">
                    {formatDate(invoice.issueDate)}
                  </span>
                  <span className="font-bold text-ink">
                    {formatCurrency(total(invoice.items, invoice.taxRate))}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-rule bg-white p-5 shadow-[0_10px_28px_rgba(31,42,36,0.06)] lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-ink">Revenue Overview</h2>
            <span className="rounded-md border border-rule bg-paper-raised px-2.5 py-1.5 text-[11px] font-bold text-ink-soft">
              Last 6 months
            </span>
          </div>

          <div className="mt-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-2xl font-bold leading-none text-ink">
                {formatCompactINR(stats.totalRevenue)}
              </p>
              <p className="mt-1 text-xs text-ink-soft">Total revenue</p>
            </div>
            <div className="rounded-md bg-ledger-tint px-2 py-1 text-xs font-bold text-ledger">
              +18.6%
            </div>
          </div>

          <div className="mt-5 grid h-56 grid-cols-[2.75rem_1fr] gap-3">
            <div className="flex flex-col justify-between pb-6 text-[10px] font-medium text-ink-soft">
              {chartTicks.map((tick, index) => (
                <span key={`${tick}-${index}`}>{tick}</span>
              ))}
            </div>
            <div className="flex min-w-0 items-end gap-2 border-b border-l border-rule px-2 pb-6">
              {monthly.data.map((item) => (
                <div
                  key={item.key}
                  className="relative flex h-full flex-1 items-end justify-center"
                >
                  <div
                    className={clsx(
                      "w-full rounded-t-md transition-colors",
                      item.amount > 0
                        ? "bg-ledger hover:bg-ledger-dark"
                        : "bg-ledger-tint"
                    )}
                    style={{
                      height: `${Math.max((item.amount / monthly.max) * 100, 4)}%`,
                    }}
                    title={formatCurrency(item.amount)}
                  />
                  <span className="absolute -bottom-5 text-[10px] font-semibold text-ink-soft">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/reports"
            className="mt-4 flex items-center justify-center gap-1 text-xs font-bold text-ledger hover:text-ledger-dark"
          >
            View full report <ArrowRight size={13} />
          </Link>
        </section>
      </div>

      <section className="rounded-lg border border-rule bg-white p-4 shadow-[0_10px_28px_rgba(31,42,36,0.06)]">
        <h2 className="px-1 text-sm font-bold text-ink">Quick actions</h2>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <QuickAction
            href="/invoices/new"
            icon={ReceiptText}
            title="Create Invoice"
            description="Add a new invoice"
          />
          <QuickAction
            href="/customers"
            icon={UserPlus}
            title="Add Customer"
            description="Create a new customer"
          />
          <QuickAction
            href="/invoices"
            icon={Upload}
            title="Upload Payment"
            description="Record a payment"
          />
          <QuickAction
            href="/reports"
            icon={BarChart3}
            title="View Reports"
            description="See detailed insights"
          />
        </div>
      </section>
    </div>
  );
}

function ClientDashboard() {
  const user = useCurrentUser();
  const bills = useAppSelector((state) =>
    user ? selectBillsForClient(user.id)(state) : []
  );

  const stats = useMemo(() => {
    return bills.reduce(
      (acc, bill) => {
        if (bill.status !== "paid") {
          acc.totalDue += bill.amount;
        }
        if (bill.status === "pending") {
          acc.upcoming += 1;
        }
        if (bill.status === "paid") {
          const paidAt = bill.paidAt ? new Date(bill.paidAt) : null;
          const now = new Date();
          if (
            paidAt &&
            paidAt.getMonth() === now.getMonth() &&
            paidAt.getFullYear() === now.getFullYear()
          ) {
            acc.paidThisMonth += bill.amount;
          }
        }
        return acc;
      },
      { totalDue: 0, upcoming: 0, paidThisMonth: 0 }
    );
  }, [bills]);

  const nearestDue = bills
    .filter((bill) => bill.status !== "paid")
    .sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    )[0];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 border-b-2 border-ink pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-ledger">
            Client dashboard
          </p>
          <h1 className="mt-1 font-display text-3xl text-ink">
            Bills awaiting action
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Track vendor bills, due dates, and payment confirmations.
          </p>
        </div>
        {nearestDue && (
          <Link
            href={`/bills/${nearestDue.id}`}
            className="btn-primary flex w-full items-center justify-center gap-2 px-4 py-2 text-xs sm:w-auto"
          >
            Quick pay {nearestDue.invoiceNumber}
            <ArrowRight size={14} />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total due"
          value={formatCurrency(stats.totalDue)}
          icon={ReceiptText}
          accent="brass"
        />
        <StatCard
          label="Upcoming bills"
          value={String(stats.upcoming)}
          icon={AlarmClock}
          accent="ledger"
        />
        <StatCard
          label="Paid this month"
          value={formatCurrency(stats.paidThisMonth)}
          icon={CircleCheck}
          accent="ledger"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="ledger-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between border-b border-rule pb-3">
            <h2 className="font-display text-xl text-ink">Recent bills</h2>
            <Link
              href="/bills"
              className="flex items-center gap-1 text-xs font-bold text-ledger hover:text-ledger-dark"
            >
              View all <ArrowRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-rule">
            {bills.slice(0, 5).map((bill) => (
              <Link
                key={bill.id}
                href={`/bills/${bill.id}`}
                className="grid gap-2 py-3 text-sm transition-colors hover:bg-ledger-tint/30 sm:grid-cols-[1fr_auto_auto] sm:items-center"
              >
                <div>
                  <p className="font-mono font-bold text-ink">
                    {bill.invoiceNumber}
                  </p>
                  <p className="text-xs text-ink-soft">{bill.vendorName}</p>
                </div>
                <p className="font-mono font-bold text-ink">
                  {formatCurrency(bill.amount)}
                </p>
                <span className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                  {formatTitleCase(bill.status)}
                </span>
              </Link>
            ))}
            {bills.length === 0 && (
              <p className="py-8 text-center text-sm text-ink-soft">
                No bills are assigned to this demo client yet.
              </p>
            )}
          </div>
        </section>

        <section className="ledger-card p-5">
          <h2 className="border-b border-rule pb-3 font-display text-xl text-ink">
            Vendor desk
          </h2>
          <div className="mt-4 space-y-3">
            {bills.slice(0, 4).map((bill) => (
              <div
                key={bill.id}
                className="rounded border border-rule bg-paper px-3 py-2"
              >
                <p className="text-sm font-bold text-ink">{bill.vendorName}</p>
                <p className="mt-1 text-xs text-ink-soft">
                  Due {formatDate(bill.dueDate)}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
