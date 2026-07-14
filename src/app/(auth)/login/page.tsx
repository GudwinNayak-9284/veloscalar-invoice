"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { Mail, Phone, ShieldCheck } from "lucide-react";
import {
  useAppDispatch,
  useAuthError,
  useCurrentUser,
  useIsAuthenticated,
  useRole,
} from "@/lib/store/hooks";
import {
  clearError,
  loginWithGoogle,
  loginWithOtp,
} from "@/lib/store/slices/authSlice";

type LoginMode = "email" | "phone";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const role = useRole();
  const isAuthenticated = useIsAuthenticated();
  const user = useCurrentUser();
  const authError = useAuthError();

  const [mode, setMode] = useState<LoginMode>("email");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!role) {
      router.replace("/role");
    }
  }, [role, router]);

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace(user.onboarded ? "/home" : "/onboarding");
    }
  }, [isAuthenticated, router, user]);

  const updateIdentifier = (value: string) => {
    setEmailOrPhone(value);
    setLocalError(null);
    dispatch(clearError());
  };

  const handleOtpFlow = () => {
    if (!role) return;
    const value = emailOrPhone.trim();

    if (!value) {
      setLocalError(`Enter your ${mode === "email" ? "email" : "phone"}.`);
      return;
    }

    if (!otpSent) {
      setOtpSent(true);
      setLocalError(null);
      return;
    }

    if (otp.trim().length < 4) {
      setLocalError("Enter the OTP to continue.");
      return;
    }

    dispatch(loginWithOtp({ emailOrPhone: value, otp: otp.trim(), role }));
  };

  const handleGoogle = () => {
    if (role) {
      dispatch(loginWithGoogle({ role }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-ledger">
          {role === "organization" ? "Organization access" : "Client access"}
        </p>
        <h1 className="mt-2 font-display text-3xl text-ink">
          Sign in to Veloscalar
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          Use a demo OTP or Google sign-in to continue.
        </p>
      </div>

      <div className="grid grid-cols-2 rounded-md border border-rule bg-paper p-1">
        {(["email", "phone"] as LoginMode[]).map((item) => {
          const Icon = item === "email" ? Mail : Phone;

          return (
            <button
              key={item}
              type="button"
              onClick={() => {
                setMode(item);
                setOtpSent(false);
                setOtp("");
                setEmailOrPhone("");
                setLocalError(null);
                dispatch(clearError());
              }}
              className={clsx(
                "flex items-center justify-center gap-2 rounded px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors",
                mode === item
                  ? "bg-ledger text-paper-raised"
                  : "text-ink-soft hover:text-ink"
              )}
            >
              <Icon size={14} />
              {item}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
            {mode === "email" ? "Email address" : "Phone number"}
          </label>
          <input
            type={mode === "email" ? "email" : "tel"}
            value={emailOrPhone}
            onChange={(event) => updateIdentifier(event.target.value)}
            placeholder={mode === "email" ? "name@company.com" : "9876543210"}
            className="input-field"
          />
        </div>

        {otpSent && (
          <div className="animate-slide-up">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
              OTP
            </label>
            <input
              inputMode="numeric"
              value={otp}
              onChange={(event) => {
                setOtp(event.target.value.replace(/\D/g, ""));
                setLocalError(null);
              }}
              placeholder="123456"
              className="input-field font-mono"
            />
          </div>
        )}

        {(localError || authError) && (
          <div className="rounded border border-stamp-red/30 bg-stamp-red-tint p-3 text-xs font-semibold text-stamp-red">
            {localError || authError}
          </div>
        )}

        <button
          type="button"
          onClick={handleOtpFlow}
          className="btn-primary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm"
        >
          <ShieldCheck size={16} />
          {otpSent ? "Verify and continue" : "Send OTP"}
        </button>

        <button
          type="button"
          onClick={handleGoogle}
          className="btn-secondary flex w-full items-center justify-center gap-2 px-4 py-3 text-sm"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}
