import { forwardRef } from "react";
import { Invoice, effectiveStatus } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { lineTotal, subtotal, taxAmount, total } from "@/lib/calculations";
import StatusStamp from "./StatusStamp";

const InvoicePreview = forwardRef<HTMLDivElement, { invoice: Invoice }>(
  function InvoicePreview({ invoice }, ref) {
    const status = effectiveStatus(invoice);

    return (
      <div
        ref={ref}
        className="relative mx-auto w-full max-w-[680px] bg-paper-raised p-5 text-ink shadow-sm sm:p-10"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {status !== "draft" && (
          <div className="absolute right-4 top-4 scale-75 sm:right-8 sm:top-8 sm:scale-100">
            <StatusStamp status={status} size="lg" />
          </div>
        )}

        <div className="flex flex-col gap-3 border-b-2 border-ink pb-6 pr-16 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:pr-28">
          <div>
            <p
              className="text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Invoice
            </p>
            <p
              className="mt-1 text-sm text-ink-soft"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {invoice.number}
            </p>
          </div>
          <div className="text-left text-sm text-ink-soft sm:text-right">
            <p>
              Issued <span className="text-ink">{formatDate(invoice.issueDate)}</span>
            </p>
            <p>
              Due <span className="text-ink">{formatDate(invoice.dueDate)}</span>
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              From
            </p>
            <p className="mt-1 font-medium">{invoice.from.name || "—"}</p>
            {invoice.from.email && (
              <p className="text-sm text-ink-soft">{invoice.from.email}</p>
            )}
            {invoice.from.address && (
              <p className="whitespace-pre-line text-sm text-ink-soft">
                {invoice.from.address}
              </p>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Bill To
            </p>
            <p className="mt-1 font-medium">{invoice.billTo.name || "—"}</p>
            {invoice.billTo.email && (
              <p className="text-sm text-ink-soft">{invoice.billTo.email}</p>
            )}
            {invoice.billTo.address && (
              <p className="whitespace-pre-line text-sm text-ink-soft">
                {invoice.billTo.address}
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 overflow-x-auto">
        <table className="min-w-[560px] w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink text-left text-xs uppercase tracking-wide text-ink-soft">
              <th className="w-8 py-2 font-medium">#</th>
              <th className="py-2 font-medium">Description</th>
              <th className="py-2 text-right font-medium">Qty</th>
              <th className="py-2 text-right font-medium">Rate</th>
              <th className="py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, i) => (
              <tr key={item.id} className="border-b border-rule">
                <td
                  className="py-2.5 text-ink-soft"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {String(i + 1).padStart(2, "0")}
                </td>
                <td className="py-2.5">{item.description || "—"}</td>
                <td
                  className="py-2.5 text-right"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {item.quantity}
                </td>
                <td
                  className="py-2.5 text-right"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {formatCurrency(item.rate)}
                </td>
                <td
                  className="py-2.5 text-right"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {formatCurrency(lineTotal(item))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        <div className="mt-4 flex justify-end">
          <div className="w-56 space-y-1.5 text-sm">
            <div className="flex justify-between text-ink-soft">
              <span>Subtotal</span>
              <span style={{ fontFamily: "var(--font-mono)" }}>
                {formatCurrency(subtotal(invoice.items))}
              </span>
            </div>
            <div className="flex justify-between text-ink-soft">
              <span>Tax ({invoice.taxRate || 0}%)</span>
              <span style={{ fontFamily: "var(--font-mono)" }}>
                {formatCurrency(taxAmount(invoice.items, invoice.taxRate))}
              </span>
            </div>
            <div className="flex justify-between border-t-2 border-ink pt-1.5 text-base font-semibold">
              <span>Total</span>
              <span style={{ fontFamily: "var(--font-mono)" }}>
                {formatCurrency(total(invoice.items, invoice.taxRate))}
              </span>
            </div>
          </div>
        </div>

        {invoice.notes && (
          <div className="mt-8 border-t border-rule pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Notes
            </p>
            <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">
              {invoice.notes}
            </p>
          </div>
        )}
      </div>
    );
  }
);

export default InvoicePreview;
