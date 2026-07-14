import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { OrgOnboardingData, ClientOnboardingData } from "@/lib/types";

interface ProfileState {
  orgProfile: OrgOnboardingData;
  clientProfile: ClientOnboardingData;
}

const initialState: ProfileState = {
  orgProfile: {
    orgName: "Veloscalar",
    logoUrl: "",
    billingEmail: "billing@veloscalar.com",
    website: "veloscalar.com",
    gstin: "",
    pan: "",
    address: "",
    country: "India",
    state: "",
    industry: "",
    currency: "INR",
    fiscalYear: "April-March",
    taxRegime: "GST - Regular",
    bankName: "",
    bankAccountNumber: "",
    bankIfsc: "",
    upiId: "veloscalar@upi",
  },
  clientProfile: {
    clientName: "",
    mobile: "",
    billingAddress: "",
    billingCity: "",
    email: "",
    gstin: "",
    pan: "",
    paymentTerms: "Net 30",
    state: "",
    preferredLanguage: "English",
    paymentPreference: "UPI",
  },
};

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    setOrgProfile(state, action: PayloadAction<OrgOnboardingData>) {
      state.orgProfile = action.payload;
    },
    updateOrgProfile(
      state,
      action: PayloadAction<Partial<OrgOnboardingData>>
    ) {
      state.orgProfile = { ...state.orgProfile, ...action.payload };
    },
    setClientProfile(state, action: PayloadAction<ClientOnboardingData>) {
      state.clientProfile = action.payload;
    },
    updateClientProfile(
      state,
      action: PayloadAction<Partial<ClientOnboardingData>>
    ) {
      state.clientProfile = { ...state.clientProfile, ...action.payload };
    },
  },
});

export const {
  setOrgProfile,
  updateOrgProfile,
  setClientProfile,
  updateClientProfile,
} = profileSlice.actions;
export default profileSlice.reducer;
