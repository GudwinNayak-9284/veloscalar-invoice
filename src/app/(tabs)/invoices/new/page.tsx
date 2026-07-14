"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { createInvoice, selectNextNumber } from "@/lib/store/slices/invoiceSlice";
import { addBill } from "@/lib/store/slices/billingSlice";
import { selectAllCustomers } from "@/lib/store/slices/customersSlice";
import { Invoice } from "@/lib/types";
import { newId, todayISO, addDaysISO } from "@/lib/format";
import { buildBillFromInvoice } from "@/lib/billing";
import InvoiceForm from "@/components/InvoiceForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewInvoicePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const orgProfile = useAppSelector((state) => state.profile.orgProfile);
  const customers = useAppSelector(selectAllCustomers);
  const nextNumber = useAppSelector(selectNextNumber);

  const draft: Invoice = {
    id: "draft",
    number: `INV-${String(nextNumber).padStart(4, "0")}`,
    status: "sent",
    issueDate: todayISO(),
    dueDate: addDaysISO(todayISO(), 14),
    from: {
      name: orgProfile.orgName || "",
      email: orgProfile.billingEmail || "",
      address: orgProfile.address || "",
    },
    billTo: { name: "", email: "", address: "" },
    items: [{ id: newId(), description: "", quantity: 1, rate: 0 }],
    taxRate: 18, // Default tax rate
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const handleSave = (invoice: Invoice) => {
    const { status, issueDate, dueDate, from, billTo, items, taxRate, notes, customerId } = invoice;
    const selectedCustomer = customers.find((customer) => customer.id === customerId);
    const createAction = createInvoice({
      status,
      issueDate,
      dueDate,
      from,
      billTo,
      items,
      taxRate,
      notes,
      customerId,
      number: invoice.number,
    });

    dispatch(createAction);
    dispatch(
      addBill(
        buildBillFromInvoice({
          invoice: createAction.payload,
          customer: selectedCustomer,
          orgProfile,
        })
      )
    );

    router.push("/invoices");
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 animate-fade-in sm:p-6 md:p-8">
      <div className="flex items-center gap-3">
        <Link
          href="/invoices"
          className="p-1.5 rounded bg-paper-raised text-ink-soft border-2 border-ink hover:bg-paper transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold font-display text-ink">New Inward Statement</h1>
          <p className="text-xs text-ink-soft mt-0.5">Generate a billing request for operational settlements.</p>
        </div>
      </div>

      <InvoiceForm
        initial={draft}
        customers={customers}
        onSave={handleSave}
        saveLabel="Create Statement"
      />
    </div>
  );
}
