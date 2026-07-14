import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { MockUser, Role } from "@/lib/types";
import { MOCK_USERS } from "@/lib/mock-data";

interface AuthState {
  user: MockUser | null;
  isAuthenticated: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  error: null,
};

const newId = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const AVATAR_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#3b82f6"];

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginWithOtp(
      state,
      action: PayloadAction<{ emailOrPhone: string; otp: string; role: Role }>
    ) {
      const { emailOrPhone, role } = action.payload;
      state.error = null;

      // Find existing user by email or phone
      const existing = MOCK_USERS.find(
        (u) => u.email === emailOrPhone || u.phone === emailOrPhone
      );

      if (existing) {
        if (!existing.roles.includes(role)) {
          state.error = `This account doesn't have ${role} access. Please choose a different role.`;
          return;
        }
        state.user = { ...existing };
        state.isAuthenticated = true;
      } else {
        // Create a new mock user
        const newUser: MockUser = {
          id: newId(),
          name: emailOrPhone.includes("@")
            ? emailOrPhone.split("@")[0]
            : "User",
          email: emailOrPhone.includes("@") ? emailOrPhone : "",
          phone: emailOrPhone.includes("@") ? "" : emailOrPhone,
          roles: [role],
          onboarded: false,
          avatarColor:
            AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        };
        state.user = newUser;
        state.isAuthenticated = true;
      }
    },

    loginWithGoogle(state, action: PayloadAction<{ role: Role }>) {
      const { role } = action.payload;
      state.error = null;
      const match = MOCK_USERS.find((u) => u.roles.includes(role));
      if (match) {
        state.user = { ...match };
        state.isAuthenticated = true;
      } else {
        state.error = "No Google account found for this role.";
      }
    },

    markOnboarded(state) {
      if (state.user) {
        state.user.onboarded = true;
      }
    },

    updateUserName(state, action: PayloadAction<string>) {
      if (state.user) {
        state.user.name = action.payload;
      }
    },

    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    },

    clearError(state) {
      state.error = null;
    },
  },
});

export const {
  loginWithOtp,
  loginWithGoogle,
  markOnboarded,
  updateUserName,
  logout,
  clearError,
} = authSlice.actions;
export default authSlice.reducer;
