import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Bill, Payment } from "@/lib/types";
import { MOCK_BILLS } from "@/lib/mock-data";

interface BillingState {
  bills: Bill[];
  payments: Payment[];
}

const initialState: BillingState = {
  bills: MOCK_BILLS,
  payments: [],
};

const newId = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const billingSlice = createSlice({
  name: "billing",
  initialState,
  reducers: {
    payBill(
      state,
      action: PayloadAction<{ billId: string; method?: string }>
    ) {
      const { billId, method = "UPI" } = action.payload;
      const bill = state.bills.find((b) => b.id === billId);
      if (bill && bill.status !== "paid") {
        bill.status = "paid";
        bill.paidAt = new Date().toISOString();
        state.payments.push({
          id: newId(),
          billId,
          amount: bill.amount,
          method,
          paidAt: bill.paidAt,
          reference: `PAY-${newId().slice(0, 8).toUpperCase()}`,
        });
      }
    },

    addBill(state, action: PayloadAction<Bill>) {
      state.bills.unshift(action.payload);
    },

    updateBillByInvoiceId(
      state,
      action: PayloadAction<{ sourceInvoiceId: string; patch: Partial<Bill> }>
    ) {
      const { sourceInvoiceId, patch } = action.payload;
      const bill = state.bills.find((b) => b.sourceInvoiceId === sourceInvoiceId);
      if (bill) {
        Object.assign(bill, patch);
      }
    },

    updateBillStatusByInvoiceId(
      state,
      action: PayloadAction<{ sourceInvoiceId: string; status: Bill["status"] }>
    ) {
      const { sourceInvoiceId, status } = action.payload;
      const bill = state.bills.find((b) => b.sourceInvoiceId === sourceInvoiceId);
      if (bill) {
        bill.status = status;
        if (status === "paid" && !bill.paidAt) {
          bill.paidAt = new Date().toISOString();
        }
      }
    },
  },
});

/* ─── Selectors ─── */
export const selectAllBills = (state: { billing: BillingState }) =>
  state.billing.bills;

export const selectBillsForClient =
  (clientId: string) => (state: { billing: BillingState }) =>
    state.billing.bills.filter((b) => b.clientId === clientId);

export const selectPendingBills = (state: { billing: BillingState }) =>
  state.billing.bills.filter((b) => b.status === "pending");

export const selectPaidBills = (state: { billing: BillingState }) =>
  state.billing.bills.filter((b) => b.status === "paid");

export const selectPaymentByBillId =
  (billId: string) => (state: { billing: BillingState }) =>
    state.billing.payments.find((p) => p.billId === billId);

export const selectBillByInvoiceId =
  (invoiceId: string) => (state: { billing: BillingState }) =>
    state.billing.bills.find((b) => b.sourceInvoiceId === invoiceId);

export const selectAllPayments = (state: { billing: BillingState }) =>
  state.billing.payments;

export const { payBill, addBill, updateBillByInvoiceId, updateBillStatusByInvoiceId } =
  billingSlice.actions;
export default billingSlice.reducer;
