import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Invoice, InvoiceStatus } from "@/lib/types";
import { MOCK_INVOICES } from "@/lib/mock-data";

interface InvoiceState {
  invoices: Invoice[];
  nextNumber: number;
}

const initialState: InvoiceState = {
  invoices: MOCK_INVOICES,
  nextNumber: 6,
};

const newId = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const invoiceSlice = createSlice({
  name: "invoices",
  initialState,
  reducers: {
    createInvoice: {
      reducer(state, action: PayloadAction<Invoice>) {
        state.invoices.unshift(action.payload);
        state.nextNumber += 1;
      },
      prepare(
        fields: Partial<
          Omit<Invoice, "id" | "number" | "createdAt" | "updatedAt">
        > & { number: string }
      ) {
        const now = new Date().toISOString();
        const invoice: Invoice = {
          status: "draft",
          issueDate: new Date().toISOString().slice(0, 10),
          dueDate: new Date(Date.now() + 14 * 86400000)
            .toISOString()
            .slice(0, 10),
          from: { name: "", email: "", address: "" },
          billTo: { name: "", email: "", address: "" },
          items: [{ id: newId(), description: "", quantity: 1, rate: 0 }],
          taxRate: 0,
          notes: "",
          ...fields,
          id: newId(),
          createdAt: now,
          updatedAt: now,
        };
        return { payload: invoice };
      },
    },

    updateInvoice(
      state,
      action: PayloadAction<{ id: string; patch: Partial<Invoice> }>
    ) {
      const { id, patch } = action.payload;
      const idx = state.invoices.findIndex((inv) => inv.id === id);
      if (idx !== -1) {
        state.invoices[idx] = {
          ...state.invoices[idx],
          ...patch,
          updatedAt: new Date().toISOString(),
        };
      }
    },

    deleteInvoice(state, action: PayloadAction<string>) {
      state.invoices = state.invoices.filter(
        (inv) => inv.id !== action.payload
      );
    },

    setInvoiceStatus(
      state,
      action: PayloadAction<{ id: string; status: InvoiceStatus }>
    ) {
      const { id, status } = action.payload;
      const idx = state.invoices.findIndex((inv) => inv.id === id);
      if (idx !== -1) {
        state.invoices[idx].status = status;
        state.invoices[idx].updatedAt = new Date().toISOString();
      }
    },
  },
});

/* ─── Selectors ─── */
export const selectAllInvoices = (state: { invoices: InvoiceState }) =>
  state.invoices.invoices;

export const selectInvoiceById =
  (id: string) => (state: { invoices: InvoiceState }) =>
    state.invoices.invoices.find((inv) => inv.id === id);

export const selectNextNumber = (state: { invoices: InvoiceState }) =>
  state.invoices.nextNumber;

export const { createInvoice, updateInvoice, deleteInvoice, setInvoiceStatus } =
  invoiceSlice.actions;
export default invoiceSlice.reducer;
