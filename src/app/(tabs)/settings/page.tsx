"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector, useCurrentUser } from "@/lib/store/hooks";
import { updateOrgProfile } from "@/lib/store/slices/profileSlice";
import { logout, updateUserName } from "@/lib/store/slices/authSlice";
import { Check, User, Building, Landmark, LogOut, Save } from "lucide-react";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi"
];

export default function SettingsPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const user = useCurrentUser();
  const orgProfile = useAppSelector((state) => state.profile.orgProfile);

  // Forms states
  const [profileName, setProfileName] = useState(user?.name || "");
  const [orgData, setOrgData] = useState({ ...orgProfile });
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName) return setErrorMsg("User Profile Name is required");
    if (!orgData.orgName) return setErrorMsg("Organization Name is required");

    dispatch(updateUserName(profileName));
    dispatch(updateOrgProfile(orgData));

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
        <h1 className="text-xl font-bold tracking-tight text-ink">Organization Settings</h1>
        <p className="text-xs text-ink-soft mt-0.5">Manage your user profile, tax regimes, and settlement banks.</p>
      </div>

      {errorMsg && (
        <div className="p-3 bg-stamp-red-tint text-stamp-red text-xs rounded-lg border border-danger/20">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 pb-8">
        {/* User profile details */}
        <div className="ledger-card p-5 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-ledger flex items-center gap-2 border-b border-rule pb-2">
            <User size={16} /> Contact Representative
          </h3>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Representative Name
            </label>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Company Profile Details */}
        <div className="ledger-card p-5 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-ledger flex items-center gap-2 border-b border-rule pb-2">
            <Building size={16} /> Company Credentials
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Organization Name
              </label>
              <input
                type="text"
                value={orgData.orgName}
                onChange={(e) => setOrgData({ ...orgData, orgName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Billing Email Address
              </label>
              <input
                type="email"
                value={orgData.billingEmail}
                onChange={(e) => setOrgData({ ...orgData, billingEmail: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Company Website
              </label>
              <input
                type="text"
                value={orgData.website}
                onChange={(e) => setOrgData({ ...orgData, website: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                State Region
              </label>
              <select
                value={orgData.state}
                onChange={(e) => setOrgData({ ...orgData, state: e.target.value })}
                className="input-field"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                GSTIN
              </label>
              <input
                type="text"
                value={orgData.gstin}
                onChange={(e) => setOrgData({ ...orgData, gstin: e.target.value.toUpperCase() })}
                className="input-field font-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                PAN
              </label>
              <input
                type="text"
                value={orgData.pan}
                onChange={(e) => setOrgData({ ...orgData, pan: e.target.value.toUpperCase() })}
                className="input-field font-mono"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
              Billing Address
            </label>
            <textarea
              value={orgData.address}
              onChange={(e) => setOrgData({ ...orgData, address: e.target.value })}
              rows={2}
              className="input-field resize-none"
            />
          </div>
        </div>

        {/* Bank details card */}
        <div className="ledger-card p-5 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-ledger flex items-center gap-2 border-b border-rule pb-2">
            <Landmark size={16} /> Settlement Account Details
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Bank Name
              </label>
              <input
                type="text"
                value={orgData.bankName}
                onChange={(e) => setOrgData({ ...orgData, bankName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Account Number
              </label>
              <input
                type="text"
                value={orgData.bankAccountNumber}
                onChange={(e) => setOrgData({ ...orgData, bankAccountNumber: e.target.value.replace(/\D/g, "") })}
                className="input-field font-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                IFSC Code
              </label>
              <input
                type="text"
                value={orgData.bankIfsc}
                onChange={(e) => setOrgData({ ...orgData, bankIfsc: e.target.value.toUpperCase() })}
                className="input-field font-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">
                UPI ID
              </label>
              <input
                type="text"
                value={orgData.upiId}
                onChange={(e) => setOrgData({ ...orgData, upiId: e.target.value })}
                className="input-field font-mono"
              />
            </div>
          </div>
        </div>

        {/* Buttons */}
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
                <Save size={16} /> Save Changes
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
