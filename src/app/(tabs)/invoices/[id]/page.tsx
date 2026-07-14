"use client";

import React, { useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { selectInvoiceById, deleteInvoice, setInvoiceStatus } from "@/lib/store/slices/invoiceSlice";
import { updateBillStatusByInvoiceId } from "@/lib/store/slices/billingSlice";
import InvoicePreview from "@/components/InvoicePreview";
import { downloadInvoicePdf } from "@/lib/pdf";
import { Download, Pencil, Send, CheckCircle2, Trash2, ArrowLeft } from "lucide-react";

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const invoice = useAppSelector((state) => selectInvoiceById(params.id)(state));
  const previewRef = useRef<HTMLDivElement>(null);

  if (!invoice) {
    return (
      <div className="p-8 text-center max-w-md mx-auto space-y-4">
        <p className="text-ink-soft text-sm">Invoice not found.</p>
        <Link href="/invoices" className="inline-block text-ledger font-semibold text-sm hover:underline">
          Back to invoices list
        </Link>
      </div>
    );
  }

  const handleDownload = async () => {
    if (!previewRef.current) return;
    await downloadInvoicePdf(previewRef.current, `${invoice.number}.pdf`);
  };

  const handleDelete = () => {
    if (confirm(`Delete invoice ${invoice.number}? This cannot be undone.`)) {
      dispatch(deleteInvoice(invoice.id));
      router.push("/invoices");
    }
  };

  const handleMarkSent = () => {
    dispatch(setInvoiceStatus({ id: invoice.id, status: "sent" }));
  };

  const handleMarkPaid = () => {
    dispatch(setInvoiceStatus({ id: invoice.id, status: "paid" }));
    dispatch(updateBillStatusByInvoiceId({ sourceInvoiceId: invoice.id, status: "paid" }));
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 animate-fade-in sm:p-6 md:p-8">
      {/* Detail header action bar */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-ink pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/invoices"
            className="p-1.5 rounded bg-paper-raised text-ink-soft border-2 border-ink hover:bg-paper transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold font-display text-ink">{invoice.number}</h1>
            <p className="text-xs text-ink-soft mt-0.5">{invoice.billTo.name}</p>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          {invoice.status === "draft" && (
            <button
              onClick={handleMarkSent}
              className="flex items-center justify-center gap-1.5 rounded border-2 border-ink bg-brass px-3 py-1.5 text-xs font-bold text-paper-raised shadow-[1px_1px_0px_0px_var(--ink)] transition-all hover:bg-brass/90"
            >
              <Send size={14} /> Send Statement
            </button>
          )}
          {invoice.status === "sent" && (
            <button
              onClick={handleMarkPaid}
              className="flex items-center justify-center gap-1.5 rounded border-2 border-ink bg-ledger px-3 py-1.5 text-xs font-bold text-paper-raised shadow-[1px_1px_0px_0px_var(--ink)] transition-all hover:bg-ledger-dark"
            >
              <CheckCircle2 size={14} /> Record Payment
            </button>
          )}
          <Link
            href={`/invoices/${invoice.id}/edit`}
            className="btn-secondary flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <Pencil size={14} /> Edit
          </Link>
          <button
            onClick={handleDownload}
            className="btn-secondary flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <Download size={14} /> PDF Statement
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center justify-center gap-1.5 rounded border-2 border-ink bg-stamp-red px-3 py-1.5 text-xs font-bold text-paper-raised shadow-[1px_1px_0px_0px_var(--ink)] transition-all hover:bg-stamp-red/90"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      {/* Invoice preview container */}
      <div className="ledger-card overflow-x-auto p-4 sm:p-6 md:p-10">
        <InvoicePreview ref={previewRef} invoice={invoice} />
      </div>
    </div>
  );
}
