import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Role } from "@/lib/types";

interface RoleState {
  role: Role | null;
}

const initialState: RoleState = {
  role: null,
};

const roleSlice = createSlice({
  name: "role",
  initialState,
  reducers: {
    setRole(state, action: PayloadAction<Role>) {
      state.role = action.payload;
    },
    clearRole(state) {
      state.role = null;
    },
  },
});

export const { setRole, clearRole } = roleSlice.actions;
export default roleSlice.reducer;
