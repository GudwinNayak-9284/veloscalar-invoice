"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAppDispatch, useCurrentUser, useRole } from "@/lib/store/hooks";
import { setOrgProfile, setClientProfile } from "@/lib/store/slices/profileSlice";
import { markOnboarded } from "@/lib/store/slices/authSlice";
import { OrgOnboardingData, ClientOnboardingData } from "@/lib/types";
import { ShieldCheck, ChevronRight, ChevronLeft, Upload, Landmark, Receipt, CreditCard, Globe } from "lucide-react";
import clsx from "clsx";

// Predefined option lists
const INDUSTRIES = ["Technology", "Healthcare", "Finance", "Retail", "Manufacturing", "Services", "Real Estate", "Other"];
const CURRENCIES = ["INR (₹)"];
const TAX_REGIMES = ["GST - Regular", "GST - Composition", "VAT", "None / Exempt"];
const FISCAL_YEARS = ["April - March", "January - December", "July - June"];
const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi"
];
const PAYMENT_TERMS = ["Due on Receipt", "Net 15", "Net 30", "Net 60"];
const PAYMENT_PREFERENCES = ["UPI", "Bank Transfer", "Credit Card", "Net Banking"];
const LANGUAGES = ["English", "Hindi", "Tamil", "Telugu", "Kannada", "Marathi", "Bengali", "Spanish", "French"];

export default function OnboardingScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const role = useRole();
  const user = useCurrentUser();

  // If not logged in, redirect to role selection
  useEffect(() => {
    if (!user) {
      router.push("/role");
    }
  }, [user, router]);

  // Step states
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  // Org State Initial
  const [orgData, setOrgLocalData] = useState<OrgOnboardingData>({
    orgName: "Veloscalar",
    logoUrl: "",
    billingEmail: user?.email || "",
    website: "veloscalar.com",
    gstin: "",
    pan: "",
    address: "",
    country: "India",
    state: "Karnataka",
    industry: "Technology",
    currency: "INR",
    fiscalYear: "April-March",
    taxRegime: "GST - Regular",
    bankName: "",
    bankAccountNumber: "",
    bankIfsc: "",
    upiId: "veloscalar@upi",
  });

  // Client State Initial
  const [clientData, setClientLocalData] = useState<ClientOnboardingData>({
    clientName: user?.name || "",
    mobile: user?.phone || "",
    billingAddress: "",
    billingCity: "",
    email: user?.email || "",
    gstin: "",
    pan: "",
    paymentTerms: "Net 30",
    state: "Karnataka",
    preferredLanguage: "English",
    paymentPreference: "UPI",
  });

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Simulated logo upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const mockUrl = URL.createObjectURL(file);
      setLogoPreview(mockUrl);
      setOrgLocalData((prev) => ({ ...prev, logoUrl: mockUrl }));
    }
  };

  const handleNext = () => {
    // Basic validation per step
    if (role === "organization") {
      if (currentStep === 1) {
        if (!orgData.orgName) return setErrorMsg("Organization Name is required");
        if (!orgData.billingEmail) return setErrorMsg("Billing Email is required");
      }
      if (currentStep === 2) {
        if (!orgData.address) return setErrorMsg("Address is required");
      }
    } else {
      if (currentStep === 1) {
        if (!clientData.clientName) return setErrorMsg("Client Name is required");
        if (!clientData.email) return setErrorMsg("Email is required");
      }
      if (currentStep === 2) {
        if (!clientData.billingAddress) return setErrorMsg("Address is required");
        if (!clientData.billingCity) return setErrorMsg("City is required");
      }
    }

    setErrorMsg(null);
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      setErrorMsg(null);
    }
  };

  const handleSubmit = () => {
    if (role === "organization") {
      dispatch(setOrgProfile(orgData));
    } else {
      dispatch(setClientProfile(clientData));
    }
    dispatch(markOnboarded());
    router.push("/home");
  };

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col justify-between sm:min-h-[500px]">
      <div>
        {/* Step indicator */}
        <div className="mb-6 flex items-center justify-between">
          <span className="text-xs font-bold text-ledger uppercase tracking-wider">
            Step {currentStep} of {totalSteps}
          </span>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={clsx(
                  "h-1.5 w-8 rounded-sm transition-all",
                  step <= currentStep ? "bg-ledger" : "bg-rule"
                )}
              />
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h1 className="text-2xl font-bold font-display text-ink">
            {role === "organization" ? "Company Ledger Setup" : "Profile Ledger Setup"}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {role === "organization"
              ? "Complete your business profile to start issuing statements."
              : "Set up your client identity to start settling incoming bills."}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded bg-stamp-red-tint text-stamp-red text-xs border-2 border-stamp-red/30 animate-slide-up">
            {errorMsg}
          </div>
        )}

        {role === "organization" ? (
          /* ──────── ORGANIZATION STEPS ──────── */
          <div className="space-y-4">
            {currentStep === 1 && (
              <div className="space-y-4 animate-slide-up">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Veloscalar"
                    value={orgData.orgName}
                    onChange={(e) => setOrgLocalData({ ...orgData, orgName: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      Billing Email
                    </label>
                    <input
                      type="email"
                      placeholder="billing@veloscalar.com"
                      value={orgData.billingEmail}
                      onChange={(e) => setOrgLocalData({ ...orgData, billingEmail: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      Website
                    </label>
                    <input
                      type="text"
                      placeholder="veloscalar.com"
                      value={orgData.website}
                      onChange={(e) => setOrgLocalData({ ...orgData, website: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      Industry
                    </label>
                    <select
                      value={orgData.industry}
                      onChange={(e) => setOrgLocalData({ ...orgData, industry: e.target.value })}
                      className="input-field"
                    >
                      {INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>
                          {ind}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      Currency
                    </label>
                    <select
                      value={orgData.currency}
                      onChange={(e) => setOrgLocalData({ ...orgData, currency: e.target.value })}
                      className="input-field"
                    >
                      {CURRENCIES.map((cur) => (
                        <option key={cur} value={cur.split(" ")[0]}>
                          {cur}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Company Logo (Simulated Upload)
                  </label>
                  <div className="flex items-center gap-4 p-4 rounded bg-paper border-2 border-dashed border-rule-strong justify-center cursor-pointer relative hover:bg-paper-raised transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    {logoPreview ? (
                      <Image
                        src={logoPreview}
                        alt="Logo preview"
                        width={48}
                        height={48}
                        unoptimized
                        className="h-12 w-12 rounded object-contain"
                      />
                    ) : (
                      <Upload size={20} className="text-ink-soft" />
                    )}
                    <span className="text-xs text-ink-soft font-semibold">
                      {logoPreview ? "Change Logo Image" : "Upload PNG/JPG Logo File"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4 animate-slide-up">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Business Address
                  </label>
                  <textarea
                    placeholder="Street, Area, Building..."
                    value={orgData.address}
                    onChange={(e) => setOrgLocalData({ ...orgData, address: e.target.value })}
                    rows={2}
                    className="input-field resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      Country
                    </label>
                    <input
                      type="text"
                      value={orgData.country}
                      onChange={(e) => setOrgLocalData({ ...orgData, country: e.target.value })}
                      className="input-field"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      State
                    </label>
                    <select
                      value={orgData.state}
                      onChange={(e) => setOrgLocalData({ ...orgData, state: e.target.value })}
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      GSTIN / UIN
                    </label>
                    <input
                      type="text"
                      placeholder="29AABCT1234F1ZP"
                      value={orgData.gstin}
                      onChange={(e) => setOrgLocalData({ ...orgData, gstin: e.target.value.toUpperCase() })}
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      PAN
                    </label>
                    <input
                      type="text"
                      placeholder="ABCDE1234F"
                      value={orgData.pan}
                      onChange={(e) => setOrgLocalData({ ...orgData, pan: e.target.value.toUpperCase() })}
                      className="input-field font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      Tax Regime
                    </label>
                    <select
                      value={orgData.taxRegime}
                      onChange={(e) => setOrgLocalData({ ...orgData, taxRegime: e.target.value })}
                      className="input-field"
                    >
                      {TAX_REGIMES.map((reg) => (
                        <option key={reg} value={reg}>
                          {reg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      Fiscal Year Cycle
                    </label>
                    <select
                      value={orgData.fiscalYear}
                      onChange={(e) => setOrgLocalData({ ...orgData, fiscalYear: e.target.value })}
                      className="input-field"
                    >
                      {FISCAL_YEARS.map((fy) => (
                        <option key={fy} value={fy}>
                          {fy}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4 animate-slide-up">
                <div className="flex items-center gap-2 p-3 bg-ledger-tint/40 rounded border-2 border-ledger/30 text-xs text-ledger mb-2">
                  <Landmark size={18} className="shrink-0" />
                  <span>Configure settlement account where your customers will settle invoices.</span>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. HDFC Bank"
                    value={orgData.bankName}
                    onChange={(e) => setOrgLocalData({ ...orgData, bankName: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Settlement Account Number
                  </label>
                  <input
                    type="text"
                    placeholder="99900012345678"
                    value={orgData.bankAccountNumber}
                    onChange={(e) => setOrgLocalData({ ...orgData, bankAccountNumber: e.target.value.replace(/\D/g, "") })}
                    className="input-field font-mono"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    IFSC Code
                  </label>
                  <input
                    type="text"
                    placeholder="HDFC0000001"
                    value={orgData.bankIfsc}
                    onChange={(e) => setOrgLocalData({ ...orgData, bankIfsc: e.target.value.toUpperCase() })}
                    className="input-field font-mono"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    UPI ID
                  </label>
                  <input
                    type="text"
                    placeholder="veloscalar@upi"
                    value={orgData.upiId}
                    onChange={(e) => setOrgLocalData({ ...orgData, upiId: e.target.value })}
                    className="input-field font-mono"
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ──────── CLIENT STEPS ──────── */
          <div className="space-y-4">
            {currentStep === 1 && (
              <div className="space-y-4 animate-slide-up">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Your Name / Client Representative
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Anita Desai"
                    value={clientData.clientName}
                    onChange={(e) => setClientLocalData({ ...clientData, clientName: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Billing Email
                  </label>
                  <input
                    type="email"
                    placeholder="anita@example.com"
                    value={clientData.email}
                    onChange={(e) => setClientLocalData({ ...clientData, email: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      placeholder="9123456780"
                      value={clientData.mobile}
                      onChange={(e) => setClientLocalData({ ...clientData, mobile: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      Language
                    </label>
                    <select
                      value={clientData.preferredLanguage}
                      onChange={(e) => setClientLocalData({ ...clientData, preferredLanguage: e.target.value })}
                      className="input-field"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4 animate-slide-up">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Billing Address
                  </label>
                  <textarea
                    placeholder="Street, Office Number..."
                    value={clientData.billingAddress}
                    onChange={(e) => setClientLocalData({ ...clientData, billingAddress: e.target.value })}
                    rows={2}
                    className="input-field resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      Billing City
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Bangalore"
                      value={clientData.billingCity}
                      onChange={(e) => setClientLocalData({ ...clientData, billingCity: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      State
                    </label>
                    <select
                      value={clientData.state}
                      onChange={(e) => setClientLocalData({ ...clientData, state: e.target.value })}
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      GSTIN (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="29AABCT1234F1ZP"
                      value={clientData.gstin}
                      onChange={(e) => setClientLocalData({ ...clientData, gstin: e.target.value.toUpperCase() })}
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                      PAN
                    </label>
                    <input
                      type="text"
                      placeholder="ABCDE1234F"
                      value={clientData.pan}
                      onChange={(e) => setClientLocalData({ ...clientData, pan: e.target.value.toUpperCase() })}
                      className="input-field font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4 animate-slide-up">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Preferred Settlement Terms
                  </label>
                  <select
                    value={clientData.paymentTerms}
                    onChange={(e) => setClientLocalData({ ...clientData, paymentTerms: e.target.value })}
                    className="input-field"
                  >
                    {PAYMENT_TERMS.map((term) => (
                      <option key={term} value={term}>
                        {term}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-xs text-ink-soft/80">
                    This sets your default expected settlement window for vendors.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
                    Preferred Settlement Mode
                  </label>
                  <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {PAYMENT_PREFERENCES.map((pref) => (
                      <button
                        type="button"
                        key={pref}
                        onClick={() => setClientLocalData({ ...clientData, paymentPreference: pref })}
                        className={clsx(
                          "py-3 rounded border-2 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer",
                          clientData.paymentPreference === pref
                            ? "border-ledger bg-ledger-tint/50 text-ledger shadow-[1px_1px_0px_0px_var(--ledger)]"
                            : "border-ink bg-paper-raised hover:bg-paper text-ink-soft hover:text-ink"
                        )}
                      >
                        {pref === "UPI" && <Globe size={16} />}
                        {pref === "Bank Transfer" && <Landmark size={16} />}
                        {pref === "Credit Card" && <CreditCard size={16} />}
                        {pref === "Net Banking" && <Receipt size={16} />}
                        {pref}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Button navigation */}
      <div className="mt-8 flex flex-col gap-3 border-t border-rule pt-4 sm:flex-row sm:gap-4">
        {currentStep > 1 && (
          <button
            onClick={handleBack}
            className="flex-1 py-3 btn-secondary flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ChevronLeft size={16} /> Back
          </button>
        )}
        <button
          onClick={handleNext}
          className="flex-[2] py-3 btn-primary flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {currentStep === totalSteps ? "Finish Setup" : "Continue"}{" "}
          {currentStep === totalSteps ? <ShieldCheck size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>
    </div>
  );
}
