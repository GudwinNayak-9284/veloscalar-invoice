import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Customer } from "@/lib/types";
import { MOCK_CUSTOMERS } from "@/lib/mock-data";

interface CustomersState {
  customers: Customer[];
}

const initialState: CustomersState = {
  customers: MOCK_CUSTOMERS,
};

const newId = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const customersSlice = createSlice({
  name: "customers",
  initialState,
  reducers: {
    addCustomer: {
      reducer(state, action: PayloadAction<Customer>) {
        state.customers.unshift(action.payload);
      },
      prepare(fields: Omit<Customer, "id" | "createdAt" | "totalInvoiced">) {
        return {
          payload: {
            ...fields,
            clientId: fields.clientId || "client-user-1",
            id: newId(),
            totalInvoiced: 0,
            createdAt: new Date().toISOString(),
          },
        };
      },
    },

    updateCustomer(
      state,
      action: PayloadAction<{ id: string; patch: Partial<Customer> }>
    ) {
      const { id, patch } = action.payload;
      const idx = state.customers.findIndex((c) => c.id === id);
      if (idx !== -1) {
        state.customers[idx] = { ...state.customers[idx], ...patch };
      }
    },

    deleteCustomer(state, action: PayloadAction<string>) {
      state.customers = state.customers.filter((c) => c.id !== action.payload);
    },
  },
});

/* ─── Selectors ─── */
export const selectAllCustomers = (state: { customers: CustomersState }) =>
  state.customers.customers;

export const selectCustomerById =
  (id: string) => (state: { customers: CustomersState }) =>
    state.customers.customers.find((c) => c.id === id);

export const { addCustomer, updateCustomer, deleteCustomer } =
  customersSlice.actions;
export default customersSlice.reducer;
