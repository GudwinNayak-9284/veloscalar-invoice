"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useRef } from "react";
import clsx from "clsx";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Landmark,
  Mail,
} from "lucide-react";
import { lineTotal, subtotal, taxAmount } from "@/lib/calculations";
import { downloadInvoicePdf } from "@/lib/pdf";
import { formatCurrency, formatDate, formatTitleCase } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { setInvoiceStatus } from "@/lib/store/slices/invoiceSlice";
import {
  payBill,
  selectAllBills,
  selectPaymentByBillId,
} from "@/lib/store/slices/billingSlice";

export default function BillDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const invoiceRef = useRef<HTMLDivElement>(null);
  const bill = useAppSelector((state) =>
    selectAllBills(state).find((item) => item.id === params.id)
  );
  const payment = useAppSelector((state) =>
    selectPaymentByBillId(params.id)(state)
  );

  if (!bill) {
    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <p className="text-sm text-ink-soft">Bill not found.</p>
        <Link
          href="/bills"
          className="mt-4 inline-block text-sm font-bold text-ledger"
        >
          Back to bills
        </Link>
      </div>
    );
  }

  const billSubtotal = subtotal(bill.items);
  const billTax = taxAmount(bill.items, bill.taxRate);
  const outstandingAmount = bill.status === "paid" ? 0 : bill.amount;
  const contactHref = `mailto:${bill.vendorEmail}?subject=${encodeURIComponent(
    `Question about ${bill.invoiceNumber}`
  )}`;

  const handlePay = () => {
    dispatch(payBill({ billId: bill.id, method: "UPI" }));
    if (bill.sourceInvoiceId) {
      dispatch(setInvoiceStatus({ id: bill.sourceInvoiceId, status: "paid" }));
    }
    router.push("/pay-success");
  };

  const handleDownload = async () => {
    if (!invoiceRef.current) return;
    await downloadInvoicePdf(invoiceRef.current, `${bill.invoiceNumber}.pdf`);
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6 md:p-8">
      <div className="no-print flex flex-col justify-between gap-4 border-b-2 border-ink pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/bills"
            className="rounded border-2 border-ink bg-paper-raised p-1.5 text-ink-soft transition-colors hover:bg-paper"
            aria-label="Back to bills"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="font-display text-3xl text-ink">
              {bill.invoiceNumber}
            </h1>
            <p className="text-sm text-ink-soft">{bill.vendorName}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={handleDownload}
            className="btn-secondary flex items-center justify-center gap-2 px-3 py-2 text-xs"
          >
            <Download size={15} />
            PDF
          </button>
          <a
            href={contactHref}
            className="btn-secondary flex items-center justify-center gap-2 px-3 py-2 text-xs"
          >
            <Mail size={15} />
            Contact
          </a>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_19rem]">
        <section ref={invoiceRef} className="ledger-card p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-5 border-b-2 border-ink pb-5 sm:flex-row sm:items-start">
            <div className="flex gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded border-2 border-ink bg-ledger text-paper-raised shadow-[2px_2px_0_var(--ink)]">
                <Image
                  src={bill.vendorLogoUrl || "/icons/icon-192.png"}
                  alt={`${bill.vendorName} logo`}
                  width={56}
                  height={56}
                  unoptimized
                  className="h-14 w-14 rounded object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-ledger">
                  Organization
                </p>
                <h2 className="mt-1 text-xl font-bold text-ink">
                  {bill.vendorName}
                </h2>
                <p className="text-sm text-ink-soft">{bill.vendorEmail}</p>
                {bill.vendorAddress && (
                  <p className="mt-1 max-w-sm text-sm text-ink-soft">
                    {bill.vendorAddress}
                  </p>
                )}
                {bill.vendorGstin && (
                  <p className="mt-1 font-mono text-xs text-ink-soft">
                    GSTIN {bill.vendorGstin}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2 text-left text-sm sm:text-right">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                  Invoice number
                </p>
                <p className="font-mono font-bold text-ink">
                  {bill.invoiceNumber}
                </p>
              </div>
              <span
                className={clsx(
                  "inline-flex rounded border px-2 py-1 text-[10px] font-bold uppercase tracking-wide",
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
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded border border-rule bg-paper p-3">
              <p className="text-[10px] font-bold uppercase text-ink-soft">
                Invoice date
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {formatDate(bill.issueDate)}
              </p>
            </div>
            <div className="rounded border border-rule bg-paper p-3">
              <p className="text-[10px] font-bold uppercase text-ink-soft">
                Due date
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {formatDate(bill.dueDate)}
              </p>
            </div>
            <div className="rounded border border-rule bg-paper p-3">
              <p className="text-[10px] font-bold uppercase text-ink-soft">
                Outstanding
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-ink">
                {formatCurrency(outstandingAmount)}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded border border-rule bg-paper p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">
              Bill To
            </p>
            <h3 className="mt-1 text-base font-bold text-ink">
              {bill.customerName || "Customer"}
            </h3>
            {bill.customerEmail && (
              <p className="text-sm text-ink-soft">{bill.customerEmail}</p>
            )}
            {bill.customerPhone && (
              <p className="text-sm text-ink-soft">{bill.customerPhone}</p>
            )}
            {bill.customerAddress && (
              <p className="mt-1 text-sm text-ink-soft">
                {bill.customerAddress}
              </p>
            )}
            {bill.customerGstin && (
              <p className="mt-1 font-mono text-xs text-ink-soft">
                GSTIN {bill.customerGstin}
              </p>
            )}
          </div>

          <div className="mt-6 overflow-x-auto rounded border border-rule">
            <table className="min-w-[560px] w-full text-left text-sm">
              <thead className="bg-paper text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="px-4 py-3">Product / Service</th>
                  <th className="px-4 py-3 text-right">Qty</th>
                  <th className="px-4 py-3 text-right">Rate</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule bg-paper-raised">
                {bill.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-semibold text-ink">
                      {item.description || "Service"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {formatCurrency(item.rate)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {formatCurrency(lineTotal(item))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-sm">
              <div className="flex justify-between text-ink-soft">
                <span>Subtotal</span>
                <span className="font-mono">{formatCurrency(billSubtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-soft">
                <span>GST / Tax ({bill.taxRate || 0}%)</span>
                <span className="font-mono">{formatCurrency(billTax)}</span>
              </div>
              <div className="flex justify-between border-t-2 border-ink pt-2 font-bold text-ink">
                <span>Total amount</span>
                <span className="font-mono">{formatCurrency(bill.amount)}</span>
              </div>
              <div className="flex justify-between text-stamp-red">
                <span>Outstanding amount</span>
                <span className="font-mono font-bold">
                  {formatCurrency(outstandingAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded border border-rule bg-paper p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ledger">
              <Landmark size={16} />
              Payment instructions
            </h3>
            <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase text-ink-soft">
                  UPI
                </p>
                <p className="font-mono text-ink">
                  {bill.paymentUpiId || "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-ink-soft">
                  Bank
                </p>
                <p className="text-ink">{bill.paymentBankName || "Not provided"}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-ink-soft">
                  Account
                </p>
                <p className="font-mono text-ink">
                  {bill.paymentAccountNumber || "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-ink-soft">
                  IFSC
                </p>
                <p className="font-mono text-ink">
                  {bill.paymentIfsc || "Not provided"}
                </p>
              </div>
            </div>
          </div>

          {bill.notes && (
            <p className="mt-5 rounded border border-rule bg-paper p-3 text-sm text-ink-soft">
              {bill.notes}
            </p>
          )}
        </section>

        <aside className="no-print space-y-4">
          <div className="ledger-card p-5">
            <h2 className="flex items-center gap-2 font-display text-xl text-ink">
              <Landmark size={18} className="text-ledger" />
              Settlement
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Submit payment through the mock settlement flow.
            </p>
            <button
              type="button"
              onClick={handlePay}
              disabled={bill.status === "paid"}
              className="btn-primary mt-4 flex w-full items-center justify-center gap-2 px-4 py-3 text-sm disabled:opacity-60"
            >
              <CheckCircle2 size={16} />
              {bill.status === "paid" ? "Already paid" : "Submit payment"}
            </button>
          </div>

          <div className="ledger-card p-5">
            <h2 className="font-display text-xl text-ink">Payment history</h2>
            {payment || bill.paidAt ? (
              <div className="mt-3 rounded border border-rule bg-paper p-3 text-sm">
                <p className="font-mono font-bold text-ink">
                  {payment?.reference ?? "PAID-DEMO"}
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  {formatCurrency(payment?.amount ?? bill.amount)} via{" "}
                  {payment?.method ?? "UPI"}
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  {formatDate((payment?.paidAt ?? bill.paidAt ?? "").slice(0, 10))}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-ink-soft">
                No payment has been recorded for this invoice.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
