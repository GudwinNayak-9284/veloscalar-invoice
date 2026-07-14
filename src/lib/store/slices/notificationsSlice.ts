import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppNotification, Role } from "@/lib/types";
import { MOCK_NOTIFICATIONS } from "@/lib/mock-data";

interface NotificationsState {
  notifications: AppNotification[];
}

const initialState: NotificationsState = {
  notifications: MOCK_NOTIFICATIONS,
};

const newId = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    addNotification: {
      reducer(state, action: PayloadAction<AppNotification>) {
        state.notifications.unshift(action.payload);
      },
      prepare(
        fields: Omit<AppNotification, "id" | "createdAt" | "read">
      ) {
        return {
          payload: {
            ...fields,
            id: newId(),
            createdAt: new Date().toISOString(),
            read: false,
          },
        };
      },
    },

    markRead(state, action: PayloadAction<string>) {
      const notif = state.notifications.find((n) => n.id === action.payload);
      if (notif) notif.read = true;
    },

    markAllRead(state, action: PayloadAction<Role>) {
      state.notifications
        .filter((n) => n.role === action.payload)
        .forEach((n) => {
          n.read = true;
        });
    },
  },
});

/* ─── Selectors ─── */
export const selectNotificationsByRole =
  (role: Role) =>
  (state: { notifications: NotificationsState }) =>
    state.notifications.notifications.filter((n) => n.role === role);

export const selectUnreadCount =
  (role: Role) =>
  (state: { notifications: NotificationsState }) =>
    state.notifications.notifications.filter(
      (n) => n.role === role && !n.read
    ).length;

export const { addNotification, markRead, markAllRead } =
  notificationsSlice.actions;
export default notificationsSlice.reducer;
