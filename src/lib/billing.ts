import { total } from "@/lib/calculations";
import type { Bill, BillStatus, Customer, Invoice, OrgOnboardingData } from "@/lib/types";

function billStatusForInvoice(invoice: Invoice): BillStatus {
  if (invoice.status === "paid") return "paid";

  const dueTime = new Date(`${invoice.dueDate}T23:59:59`).getTime();
  return dueTime < Date.now() ? "overdue" : "pending";
}

export function buildBillFromInvoice({
  invoice,
  customer,
  orgProfile,
  existingBillId,
}: {
  invoice: Invoice;
  customer?: Customer;
  orgProfile: OrgOnboardingData;
  existingBillId?: string;
}): Bill {
  const customerName = customer?.name || invoice.billTo.name;
  const customerEmail = customer?.email || invoice.billTo.email;
  const customerAddress = customer?.address || invoice.billTo.address;

  return {
    id: existingBillId || `bill-${invoice.id}`,
    sourceInvoiceId: invoice.id,
    customerId: customer?.id || invoice.customerId,
    invoiceNumber: invoice.number,
    vendorName: invoice.from.name || orgProfile.orgName || "Veloscalar",
    vendorEmail: invoice.from.email || orgProfile.billingEmail,
    vendorAddress: invoice.from.address || orgProfile.address,
    vendorLogoUrl: orgProfile.logoUrl,
    vendorWebsite: orgProfile.website,
    vendorGstin: orgProfile.gstin,
    customerName,
    customerEmail,
    customerPhone: customer?.phone || "",
    customerAddress,
    customerGstin: customer?.gstin || "",
    amount: total(invoice.items, invoice.taxRate),
    taxRate: invoice.taxRate,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    status: billStatusForInvoice(invoice),
    items: invoice.items,
    notes: invoice.notes,
    paymentUpiId: orgProfile.upiId,
    paymentBankName: orgProfile.bankName,
    paymentAccountNumber: orgProfile.bankAccountNumber,
    paymentIfsc: orgProfile.bankIfsc,
    clientId: customer?.clientId || "client-user-1",
  };
}
