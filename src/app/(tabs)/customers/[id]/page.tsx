"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import StatusStamp from "@/components/StatusStamp";
import { total } from "@/lib/calculations";
import { formatCurrency, formatDate } from "@/lib/format";
import { useAppSelector } from "@/lib/store/hooks";
import { selectCustomerById } from "@/lib/store/slices/customersSlice";
import { selectAllInvoices } from "@/lib/store/slices/invoiceSlice";
import { effectiveStatus } from "@/lib/types";

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const customer = useAppSelector((state) =>
    selectCustomerById(params.id)(state)
  );
  const invoices = useAppSelector(selectAllInvoices);

  if (!customer) {
    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <p className="text-sm text-ink-soft">Customer not found.</p>
        <Link
          href="/customers"
          className="mt-4 inline-block text-sm font-bold text-ledger"
        >
          Back to customers
        </Link>
      </div>
    );
  }

  const customerInvoices = invoices.filter(
    (invoice) =>
      invoice.customerId === customer.id ||
      invoice.billTo.name.toLowerCase() === customer.name.toLowerCase()
  );
  const invoicedTotal = customerInvoices.reduce(
    (sum, invoice) => sum + total(invoice.items, invoice.taxRate),
    0
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6 md:p-8">
      <div className="flex items-center gap-3 border-b-2 border-ink pb-4">
        <Link
          href="/customers"
          className="rounded border-2 border-ink bg-paper-raised p-1.5 text-ink-soft transition-colors hover:bg-paper"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="font-display text-3xl text-ink">{customer.name}</h1>
          <p className="text-sm text-ink-soft">
            Customer profile and invoice history
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <aside className="ledger-card p-5">
          <h2 className="font-display text-xl text-ink">Profile</h2>
          <div className="mt-4 space-y-3 text-sm text-ink-soft">
            <p className="flex items-center gap-2">
              <Mail size={15} className="text-ledger" />
              {customer.email}
            </p>
            {customer.phone && (
              <p className="flex items-center gap-2">
                <Phone size={15} className="text-ledger" />
                {customer.phone}
              </p>
            )}
            {customer.address && (
              <p className="flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 text-ledger" />
                <span>{customer.address}</span>
              </p>
            )}
          </div>

          <div className="mt-5 rounded border border-rule bg-paper p-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
              Total invoiced
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-ink">
              {formatCurrency(invoicedTotal)}
            </p>
          </div>
        </aside>

        <section className="ledger-card p-5">
          <div className="mb-4 flex items-center justify-between border-b border-rule pb-3">
            <h2 className="font-display text-xl text-ink">Invoices</h2>
            <span className="text-xs font-bold uppercase tracking-wide text-ink-soft">
              {customerInvoices.length} records
            </span>
          </div>

          <div className="divide-y divide-rule">
            {customerInvoices.map((invoice) => {
              const status = effectiveStatus(invoice);

              return (
                <Link
                  key={invoice.id}
                  href={`/invoices/${invoice.id}`}
                  className="grid gap-2 py-3 text-sm transition-colors hover:bg-ledger-tint/30 sm:grid-cols-[1fr_auto_auto] sm:items-center"
                >
                  <div>
                    <p className="font-mono font-bold text-ink">
                      {invoice.number}
                    </p>
                    <p className="text-xs text-ink-soft">
                      Due {formatDate(invoice.dueDate)}
                    </p>
                  </div>
                  <p className="font-mono font-bold text-ink">
                    {formatCurrency(total(invoice.items, invoice.taxRate))}
                  </p>
                  <StatusStamp status={status} />
                </Link>
              );
            })}

            {customerInvoices.length === 0 && (
              <p className="py-8 text-center text-sm text-ink-soft">
                No invoices have been issued to this customer yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
