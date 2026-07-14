"use client";

import { useState } from "react";
import { Customer, Invoice, LineItem } from "@/lib/types";
import { newId } from "@/lib/format";
import { Plus, Trash2 } from "lucide-react";
import InvoicePreview from "./InvoicePreview";

const inputClass =
  "w-full rounded border border-rule-strong bg-paper-raised px-3 py-2 text-sm text-ink placeholder:text-ink-soft/60 focus:border-ledger focus:outline-none focus:ring-1 focus:ring-ledger";
const labelClass =
  "mb-1 block small-label font-semibold text-ink-soft";

export default function InvoiceForm({
  initial,
  onSave,
  customers = [],
  saveLabel = "Save Invoice",
}: {
  initial: Invoice;
  onSave: (invoice: Invoice) => void;
  customers?: Customer[];
  saveLabel?: string;
}) {
  const [invoice, setInvoice] = useState<Invoice>(initial);

  function patch(p: Partial<Invoice>) {
    setInvoice((prev) => ({ ...prev, ...p }));
  }

  function patchItem(id: string, p: Partial<LineItem>) {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...p } : item
      ),
    }));
  }

  function addItem() {
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: newId(), description: "", quantity: 1, rate: 0 },
      ],
    }));
  }

  function removeItem(id: string) {
    setInvoice((prev) => ({
      ...prev,
      items:
        prev.items.length > 1
          ? prev.items.filter((item) => item.id !== id)
          : prev.items,
    }));
  }

  function assignCustomer(customerId: string) {
    const customer = customers.find((item) => item.id === customerId);
    if (!customer) {
      patch({ customerId: undefined });
      return;
    }

    patch({
      customerId: customer.id,
      billTo: {
        name: customer.name,
        email: customer.email,
        address: customer.address,
      },
    });
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="space-y-6">
        <section className="rounded-md border border-rule-strong bg-paper-raised p-5">
          <h2
            className="mb-4 text-lg text-ink"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Details
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Invoice number</label>
              <input
                className={inputClass}
                value={invoice.number}
                onChange={(e) => patch({ number: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Tax rate (%)</label>
              <input
                type="number"
                min={0}
                step="0.1"
                className={inputClass}
                value={invoice.taxRate}
                onChange={(e) =>
                  patch({ taxRate: parseFloat(e.target.value) || 0 })
                }
              />
            </div>
            <div>
              <label className={labelClass}>Issue date</label>
              <input
                type="date"
                className={inputClass}
                value={invoice.issueDate}
                onChange={(e) => patch({ issueDate: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Due date</label>
              <input
                type="date"
                className={inputClass}
                value={invoice.dueDate}
                onChange={(e) => patch({ dueDate: e.target.value })}
              />
            </div>
          </div>
        </section>

        <section className="rounded-md border border-rule-strong bg-paper-raised p-5">
          <h2
            className="mb-4 text-lg text-ink"
            style={{ fontFamily: "var(--font-display)" }}
          >
            From
          </h2>
          <div className="space-y-3">
            <input
              className={inputClass}
              placeholder="Your business name"
              value={invoice.from.name}
              onChange={(e) =>
                patch({ from: { ...invoice.from, name: e.target.value } })
              }
            />
            <input
              className={inputClass}
              placeholder="Email"
              value={invoice.from.email}
              onChange={(e) =>
                patch({ from: { ...invoice.from, email: e.target.value } })
              }
            />
            <textarea
              className={inputClass}
              placeholder="Address"
              rows={2}
              value={invoice.from.address}
              onChange={(e) =>
                patch({ from: { ...invoice.from, address: e.target.value } })
              }
            />
          </div>
        </section>

        <section className="rounded-md border border-rule-strong bg-paper-raised p-5">
          <h2
            className="mb-4 text-lg text-ink"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Bill To
          </h2>
          <div className="space-y-3">
            {customers.length > 0 && (
              <div>
                <label className={labelClass}>Assign customer</label>
                <select
                  className={inputClass}
                  value={invoice.customerId || ""}
                  onChange={(e) => assignCustomer(e.target.value)}
                >
                  <option value="">Manual customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <input
              className={inputClass}
              placeholder="Client name"
              value={invoice.billTo.name}
              onChange={(e) =>
                patch({ billTo: { ...invoice.billTo, name: e.target.value } })
              }
            />
            <input
              className={inputClass}
              placeholder="Client email"
              value={invoice.billTo.email}
              onChange={(e) =>
                patch({
                  billTo: { ...invoice.billTo, email: e.target.value },
                })
              }
            />
            <textarea
              className={inputClass}
              placeholder="Client address"
              rows={2}
              value={invoice.billTo.address}
              onChange={(e) =>
                patch({
                  billTo: { ...invoice.billTo, address: e.target.value },
                })
              }
            />
          </div>
        </section>

        <section className="rounded-md border border-rule-strong bg-paper-raised p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2
              className="text-lg text-ink"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Line Items
            </h2>
            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-1 rounded bg-ledger-tint px-2.5 py-1 text-xs font-semibold text-ledger-dark hover:bg-ledger-tint/70"
            >
              <Plus size={13} /> Add item
            </button>
          </div>
          <div className="space-y-3">
            {invoice.items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[1fr_1fr_auto] items-start gap-2 sm:grid-cols-[1fr_5rem_7rem_auto]"
              >
                <input
                  className={inputClass + " col-span-3 sm:col-span-1"}
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) =>
                    patchItem(item.id, { description: e.target.value })
                  }
                />
                <input
                  type="number"
                  min={0}
                  step="1"
                  className={inputClass}
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) =>
                    patchItem(item.id, {
                      quantity: parseFloat(e.target.value) || 0,
                    })
                  }
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className={inputClass}
                  placeholder="Rate"
                  value={item.rate}
                  onChange={(e) =>
                    patchItem(item.id, {
                      rate: parseFloat(e.target.value) || 0,
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  disabled={invoice.items.length <= 1}
                  className="mt-1.5 shrink-0 justify-self-end text-ink-soft hover:text-stamp-red disabled:opacity-30"
                  aria-label="Remove item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-rule-strong bg-paper-raised p-5">
          <label className={labelClass}>Notes</label>
          <textarea
            className={inputClass}
            rows={3}
            placeholder="Payment terms, thank-you note, bank details…"
            value={invoice.notes}
            onChange={(e) => patch({ notes: e.target.value })}
          />
        </section>

        <button
          type="button"
          onClick={() => onSave(invoice)}
          className="w-full rounded bg-ledger py-3 text-sm font-semibold text-paper-raised hover:bg-ledger-dark"
        >
          {saveLabel}
        </button>
      </div>

      <div className="min-w-0 overflow-x-auto lg:sticky lg:top-6 lg:self-start">
        <p className={labelClass + " mb-2 text-center lg:text-left"}>
          Live preview
        </p>
        <InvoicePreview invoice={invoice} />
      </div>
    </div>
  );
}
