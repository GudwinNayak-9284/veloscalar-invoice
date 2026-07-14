"use client";

import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import createWebStorage from "redux-persist/lib/storage/createWebStorage";

type WebStorage = ReturnType<typeof createWebStorage>;

const createNoopStorage = (): WebStorage => {
  return {
    getItem() {
      return Promise.resolve(null);
    },
    setItem(_key: string, value: string) {
      void value;
      return Promise.resolve();
    },
    removeItem() {
      return Promise.resolve();
    },
  };
};

const storage =
  typeof window !== "undefined"
    ? createWebStorage("local")
    : createNoopStorage();


import roleReducer from "./slices/roleSlice";
import authReducer from "./slices/authSlice";
import invoiceReducer from "./slices/invoiceSlice";
import profileReducer from "./slices/profileSlice";
import customersReducer from "./slices/customersSlice";
import billingReducer from "./slices/billingSlice";
import notificationsReducer from "./slices/notificationsSlice";

const rootReducer = combineReducers({
  role: roleReducer,
  auth: authReducer,
  invoices: invoiceReducer,
  profile: profileReducer,
  customers: customersReducer,
  billing: billingReducer,
  notifications: notificationsReducer,
});

const persistConfig = {
  key: "veloscalar-invoice-workflow",
  version: 2,
  storage,
  whitelist: [
    "role",
    "auth",
    "invoices",
    "profile",
    "customers",
    "billing",
    "notifications",
  ],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
