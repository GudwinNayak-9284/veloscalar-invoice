/* ─── Roles ─── */
export type Role = "organization" | "client";

/* ─── Mock User ─── */
export type MockUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  roles: Role[];
  onboarded: boolean;
  avatarColor: string;
};

/* ─── Invoice ─── */
export type InvoiceStatus = "draft" | "sent" | "paid";

export type LineItem = {
  id: string;
  description: string;
  quantity: number;
  rate: number;
};

export type Party = {
  name: string;
  email: string;
  address: string;
};

export type Invoice = {
  id: string;
  number: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  from: Party;
  billTo: Party;
  items: LineItem[];
  taxRate: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
  customerId?: string;
};

export type EffectiveStatus = InvoiceStatus | "overdue";

export function effectiveStatus(invoice: Invoice): EffectiveStatus {
  if (invoice.status === "paid" || invoice.status === "draft")
    return invoice.status;
  const isPastDue =
    new Date(invoice.dueDate).setHours(23, 59, 59, 999) < Date.now();
  return isPastDue ? "overdue" : "sent";
}

/* ─── Customers (Org) ─── */
export type Customer = {
  id: string;
  clientId?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  gstin: string;
  totalInvoiced: number;
  createdAt: string;
};

/* ─── Bills (Client) ─── */
export type BillStatus = "pending" | "paid" | "overdue";

export type Bill = {
  id: string;
  sourceInvoiceId?: string;
  customerId?: string;
  invoiceNumber: string;
  vendorName: string;
  vendorEmail: string;
  vendorAddress?: string;
  vendorLogoUrl?: string;
  vendorWebsite?: string;
  vendorGstin?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerGstin?: string;
  amount: number;
  taxRate: number;
  issueDate: string;
  dueDate: string;
  status: BillStatus;
  items: LineItem[];
  notes: string;
  paymentUpiId?: string;
  paymentBankName?: string;
  paymentAccountNumber?: string;
  paymentIfsc?: string;
  paidAt?: string;
  clientId: string;
};

/* ─── Payments ─── */
export type Payment = {
  id: string;
  billId: string;
  amount: number;
  method: string;
  paidAt: string;
  reference: string;
};

/* ─── Notifications ─── */
export type NotificationType =
  | "invoice_paid"
  | "invoice_overdue"
  | "new_customer"
  | "bill_received"
  | "payment_due"
  | "payment_confirmed";

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
  role: Role;
  linkTo?: string;
};

/* ─── Organization Onboarding ─── */
export type OrgOnboardingData = {
  orgName: string;
  logoUrl: string;
  billingEmail: string;
  website: string;
  gstin: string;
  pan: string;
  address: string;
  country: string;
  state: string;
  industry: string;
  currency: string;
  fiscalYear: string;
  taxRegime: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfsc: string;
  upiId: string;
};

/* ─── Client Onboarding ─── */
export type ClientOnboardingData = {
  clientName: string;
  mobile: string;
  billingAddress: string;
  billingCity: string;
  email: string;
  gstin: string;
  pan: string;
  paymentTerms: string;
  state: string;
  preferredLanguage: string;
  paymentPreference: string;
};

/* ─── Legacy – kept for backward compat during migration ─── */
export type BusinessProfile = {
  name: string;
  email: string;
  address: string;
};
