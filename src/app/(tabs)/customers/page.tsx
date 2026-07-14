"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { selectAllCustomers, addCustomer } from "@/lib/store/slices/customersSlice";
import { selectAllInvoices } from "@/lib/store/slices/invoiceSlice";
import { total } from "@/lib/calculations";
import { formatCurrency } from "@/lib/format";
import { Search, UserPlus, X, Mail, Phone, BadgePercent, ArrowRight } from "lucide-react";

export default function CustomersPage() {
  const dispatch = useAppDispatch();
  const customers = useAppSelector(selectAllCustomers);
  const invoices = useAppSelector(selectAllInvoices);

  // States
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    gstin: "",
  });
  const [validationError, setValidationError] = useState<string | null>(null);

  // Compute actual invoiced value per customer dynamically
  const customerListWithInvoicedAmount = useMemo(() => {
    return customers.map((cust) => {
      const amount = invoices
        .filter((inv) => inv.customerId === cust.id || inv.billTo.name.toLowerCase() === cust.name.toLowerCase())
        .reduce((sum, inv) => sum + total(inv.items, inv.taxRate), 0);
      return { ...cust, totalInvoiced: amount };
    });
  }, [customers, invoices]);

  const filteredCustomers = useMemo(() => {
    return customerListWithInvoicedAmount.filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [customerListWithInvoicedAmount, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      setValidationError("Customer Name and Email are required.");
      return;
    }
    dispatch(
      addCustomer({
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        gstin: form.gstin,
      })
    );
    // Reset Form
    setForm({ name: "", email: "", phone: "", address: "", gstin: "" });
    setValidationError(null);
    setIsModalOpen(false);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 animate-fade-in sm:p-6 md:p-8">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-rule pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink font-sans">Customer Directory</h1>
          <p className="text-xs text-ink-soft mt-0.5">Manage details and invoice records for registered accounts.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-ledger px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-ledger-dark sm:w-auto"
        >
          <UserPlus size={14} /> Add Customer
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">
          <Search size={16} />
        </div>
        <input
          type="text"
          placeholder="Search customers by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-10"
        />
      </div>

      {/* Customers Cards Grid */}
      {filteredCustomers.length === 0 ? (
        <div className="ledger-card p-12 text-center text-ink-soft text-sm">
          No customers found in directory.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.map((cust) => (
            <div
              key={cust.id}
              className="ledger-card p-5 border border-rule bg-paper-raised hover:border-accent/40 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-ink text-base truncate">{cust.name}</h3>
                  <span className="text-[10px] font-semibold text-ledger bg-ledger-glow px-2 py-0.5 rounded uppercase">
                    Active
                  </span>
                </div>

                <div className="space-y-2 text-xs text-ink-soft">
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-text-muted shrink-0" />
                    <span className="truncate">{cust.email}</span>
                  </div>
                  {cust.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={13} className="text-text-muted shrink-0" />
                      <span>{cust.phone}</span>
                    </div>
                  )}
                  {cust.gstin && (
                    <div className="flex items-center gap-2 font-mono">
                      <BadgePercent size={13} className="text-text-muted shrink-0" />
                      <span>GST: {cust.gstin}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-rule/40 flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase font-bold text-text-muted">Total Invoiced</span>
                  <p className="font-mono text-sm font-bold text-ink mt-0.5">
                    {formatCurrency(cust.totalInvoiced)}
                  </p>
                </div>
                <Link
                  href={`/customers/${cust.id}`}
                  className="text-xs font-semibold text-ledger hover:text-ledger-light flex items-center gap-1 transition-colors"
                >
                  Statement <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD CUSTOMER DIALOG */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="ledger-card max-w-md w-full p-6 animate-scale-in border border-ink shadow-lg">
            <div className="flex justify-between items-start border-b border-rule pb-3 mb-4">
              <h4 className="font-bold text-ink text-base flex items-center gap-2">
                <UserPlus size={18} className="text-ledger" /> New Customer Profile
              </h4>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-text-muted hover:text-ink p-1 rounded-lg bg-paper"
              >
                <X size={16} />
              </button>
            </div>

            {validationError && (
              <div className="mb-4 p-2.5 rounded bg-stamp-red-tint text-stamp-red text-xs border border-danger/25">
                {validationError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                  Customer / Business Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Reliance Retail"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                  autoFocus
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                  Billing Email
                </label>
                <input
                  type="email"
                  placeholder="accounts@reliance.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    placeholder="9988776655"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                    GSTIN
                  </label>
                  <input
                    type="text"
                    placeholder="27AABCR1234E1ZR"
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                    className="input-field font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                  Billing Address
                </label>
                <textarea
                  placeholder="Street, Office Number, City, Pincode..."
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  rows={2}
                  className="input-field resize-none"
                />
              </div>

              <div className="flex flex-col gap-3 border-t border-rule pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-paper border border-rule text-ink text-xs font-semibold rounded-lg hover:bg-paper-raised transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-ledger text-white text-xs font-semibold rounded-lg hover:bg-ledger-dark transition-colors cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
