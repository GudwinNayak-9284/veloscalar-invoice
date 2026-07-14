import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux";
import type { RootState, AppDispatch } from "./index";

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

/* ─── Convenience hooks ─── */
export const useCurrentUser = () => useAppSelector((s) => s.auth.user);
export const useRole = () => useAppSelector((s) => s.role.role);
export const useIsAuthenticated = () =>
  useAppSelector((s) => s.auth.isAuthenticated);
export const useIsOnboarded = () =>
  useAppSelector((s) => s.auth.user?.onboarded ?? false);
export const useAuthError = () => useAppSelector((s) => s.auth.error);
