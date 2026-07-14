"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { selectInvoiceById, updateInvoice } from "@/lib/store/slices/invoiceSlice";
import { updateBillByInvoiceId } from "@/lib/store/slices/billingSlice";
import { selectAllCustomers } from "@/lib/store/slices/customersSlice";
import { Invoice } from "@/lib/types";
import { buildBillFromInvoice } from "@/lib/billing";
import InvoiceForm from "@/components/InvoiceForm";
import { ArrowLeft } from "lucide-react";

export default function EditInvoicePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const invoice = useAppSelector((state) => selectInvoiceById(params.id)(state));
  const customers = useAppSelector(selectAllCustomers);
  const orgProfile = useAppSelector((state) => state.profile.orgProfile);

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

  const handleSave = (updated: Invoice) => {
    const selectedCustomer = customers.find((customer) => customer.id === updated.customerId);
    dispatch(updateInvoice({ id: updated.id, patch: updated }));
    dispatch(
      updateBillByInvoiceId({
        sourceInvoiceId: updated.id,
        patch: buildBillFromInvoice({
          invoice: updated,
          customer: selectedCustomer,
          orgProfile,
        }),
      })
    );
    router.push(`/invoices/${updated.id}`);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 animate-fade-in sm:p-6 md:p-8">
      <div className="flex items-center gap-3">
        <Link
          href={`/invoices/${invoice.id}`}
          className="p-1.5 rounded bg-paper-raised text-ink-soft border-2 border-ink hover:bg-paper transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold font-display text-ink">Edit Statement</h1>
          <p className="text-xs text-ink-soft mt-0.5 font-mono">Modify the details of statement {invoice.number}.</p>
        </div>
      </div>

      <InvoiceForm
        initial={invoice}
        customers={customers}
        onSave={handleSave}
        saveLabel="Save Changes"
      />
    </div>
  );
}
