"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector, useCurrentUser } from "@/lib/store/hooks";
import { updateClientProfile } from "@/lib/store/slices/profileSlice";
import { logout, updateUserName } from "@/lib/store/slices/authSlice";
import { Check, User, CreditCard, LogOut, Save } from "lucide-react";
import clsx from "clsx";

const PAYMENT_PREFERENCES = ["UPI", "Bank Transfer", "Credit Card", "Net Banking"];
const LANGUAGES = ["English", "Hindi", "Tamil", "Telugu", "Kannada", "Marathi", "Bengali", "Spanish", "French"];

export default function ClientSettingsPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const user = useCurrentUser();
  const clientProfile = useAppSelector((state) => state.profile.clientProfile);

  // Form states
  const [profileName, setProfileName] = useState(user?.name || "");
  const [clientData, setClientData] = useState({ ...clientProfile });
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName) return setErrorMsg("User Profile Name is required");
    if (!clientData.clientName) return setErrorMsg("Client Name is required");

    dispatch(updateUserName(profileName));
    dispatch(updateClientProfile(clientData));

    setSaved(true);
    setErrorMsg(null);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleLogout = () => {
    dispatch(logout());
    router.push("/role");
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4 animate-fade-in sm:p-6 md:p-8">
      <div className="border-b border-rule pb-4">
        <h1 className="text-xl font-bold tracking-tight text-ink">Client Profile Settings</h1>
        <p className="text-xs text-ink-soft mt-0.5">Manage your settlement preferences, billing details, and communication settings.</p>
      </div>

      {errorMsg && (
        <div className="p-3 bg-stamp-red-tint text-stamp-red text-xs rounded-lg border border-danger/20">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 pb-8">
        {/* User representative settings */}
        <div className="ledger-card p-5 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-ledger flex items-center gap-2 border-b border-rule pb-2">
            <User size={16} /> Client Representative
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Full Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Communication Language
              </label>
              <select
                value={clientData.preferredLanguage}
                onChange={(e) => setClientData({ ...clientData, preferredLanguage: e.target.value })}
                className="input-field"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Corporate Billing details */}
        <div className="ledger-card p-5 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-ledger flex items-center gap-2 border-b border-rule pb-2">
            <User size={16} /> Corporate Profile
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Client / Business Name
              </label>
              <input
                type="text"
                value={clientData.clientName}
                onChange={(e) => setClientData({ ...clientData, clientName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Billing Email
              </label>
              <input
                type="email"
                value={clientData.email}
                onChange={(e) => setClientData({ ...clientData, email: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Mobile Number
              </label>
              <input
                type="tel"
                value={clientData.mobile}
                onChange={(e) => setClientData({ ...clientData, mobile: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                GSTIN (Optional)
              </label>
              <input
                type="text"
                value={clientData.gstin}
                onChange={(e) => setClientData({ ...clientData, gstin: e.target.value.toUpperCase() })}
                className="input-field font-mono"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                PAN
              </label>
              <input
                type="text"
                value={clientData.pan}
                onChange={(e) => setClientData({ ...clientData, pan: e.target.value.toUpperCase() })}
                className="input-field font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Billing Address
              </label>
              <input
                type="text"
                value={clientData.billingAddress}
                onChange={(e) => setClientData({ ...clientData, billingAddress: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                City / Region
              </label>
              <input
                type="text"
                value={clientData.billingCity}
                onChange={(e) => setClientData({ ...clientData, billingCity: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Settlement options */}
        <div className="ledger-card p-5 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-ledger flex items-center gap-2 border-b border-rule pb-2">
            <CreditCard size={16} /> Settlement Configurations
          </h3>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Preferred Channel
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              {PAYMENT_PREFERENCES.map((pref) => (
                <button
                  type="button"
                  key={pref}
                  onClick={() => setClientData({ ...clientData, paymentPreference: pref })}
                  className={clsx(
                    "py-2.5 rounded border text-xs font-semibold cursor-pointer transition-all",
                    clientData.paymentPreference === pref
                      ? "border-accent bg-ledger-tint/10 text-ledger"
                      : "border-rule bg-paper text-ink-soft hover:text-ink"
                  )}
                >
                  {pref}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <button
            type="submit"
            className="flex-1 py-3 rounded-lg font-semibold bg-ledger text-white hover:bg-ledger-dark flex items-center justify-center gap-2 transition-all cursor-pointer shadow"
          >
            {saved ? (
              <>
                <Check size={16} /> Saved Successfully
              </>
            ) : (
              <>
                <Save size={16} /> Save Settings
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex-1 py-3 rounded-lg font-semibold bg-paper border border-rule text-stamp-red hover:bg-stamp-red-tint/10 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </form>
    </div>
  );
}
