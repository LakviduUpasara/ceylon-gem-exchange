"use client";

import { useState, type FormEvent } from "react";
import {
  Phone,
  MapPin,
  Building2,
  Globe,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Hash,
  Map,
} from "lucide-react";
import type { AuthUserProfile } from "@cgx/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiCompleteOnboardingProfile } from "@/features/auth/api/auth.api";

export const CGX_COUNTRIES = [
  { code: "LK", label: "Sri Lanka", dial: "+94" },
  { code: "US", label: "United States", dial: "+1" },
  { code: "GB", label: "United Kingdom", dial: "+44" },
  { code: "AE", label: "United Arab Emirates", dial: "+971" },
  { code: "SG", label: "Singapore", dial: "+65" },
  { code: "CH", label: "Switzerland", dial: "+41" },
  { code: "JP", label: "Japan", dial: "+81" },
  { code: "AU", label: "Australia", dial: "+61" },
  { code: "TH", label: "Thailand", dial: "+66" },
  { code: "IN", label: "India", dial: "+91" },
  { code: "DE", label: "Germany", dial: "+49" },
  { code: "FR", label: "France", dial: "+33" },
  { code: "HK", label: "Hong Kong", dial: "+852" },
  { code: "CA", label: "Canada", dial: "+1" },
] as const;

interface ContactAddressFormProps {
  user: AuthUserProfile;
  accessToken: string;
  submitLabel?: string;
  onSuccess: (updatedUser: AuthUserProfile) => void;
  onSkip?: () => void;
  showSuccessBanner?: boolean;
}

export function ContactAddressForm({
  user,
  accessToken,
  submitLabel = "Save & Continue to Dashboard",
  onSuccess,
  onSkip,
  showSuccessBanner = false,
}: ContactAddressFormProps) {
  const [countryCode, setCountryCode] = useState(user.countryCode || "LK");
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber ?? "");
  const [addressLine, setAddressLine] = useState(user.addressLine ?? "");
  const [addressLine2, setAddressLine2] = useState(user.addressLine2 ?? "");
  const [addressLine3, setAddressLine3] = useState(user.addressLine3 ?? "");
  const [city, setCity] = useState(user.city ?? "");
  const [stateProvince, setStateProvince] = useState(user.stateProvince ?? "");
  const [postalCode, setPostalCode] = useState(user.postalCode ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const selectedCountry =
    CGX_COUNTRIES.find((c) => c.code === countryCode) ?? CGX_COUNTRIES[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMsg(null);
    setLoading(true);
    try {
      const updatedUser = await apiCompleteOnboardingProfile(
        {
          phoneNumber: phoneNumber.trim(),
          addressLine: addressLine.trim(),
          addressLine2: addressLine2.trim(),
          addressLine3: addressLine3.trim(),
          city: city.trim(),
          stateProvince: stateProvince.trim(),
          postalCode: postalCode.trim(),
          countryCode,
        },
        accessToken
      );
      if (showSuccessBanner) {
        setSavedMsg("Your contact number and delivery address have been saved.");
      }
      onSuccess(updatedUser);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save your contact details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Section 1: Contact Information */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between border-b border-[#E2E8F2] pb-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#071B38]">
            1. Contact Information
          </h2>
          <span className="text-[11px] text-[#64748B]">Required for delivery &amp; alerts</span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cgx-country"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
            >
              <Globe className="h-3.5 w-3.5 text-[#0B43A8]" />
              Country / Region <span className="text-[#EA3943]">*</span>
            </label>
            <select
              id="cgx-country"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] transition-colors focus:border-[#0B43A8] focus:outline-none focus:ring-2 focus:ring-[#0B43A8]/15"
            >
              {CGX_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label} ({c.dial})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="cgx-phone"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
            >
              <Phone className="h-3.5 w-3.5 text-[#0B43A8]" />
              Phone / WhatsApp Number <span className="text-[#EA3943]">*</span>
            </label>
            <Input
              id="cgx-phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder={`${selectedCountry.dial} 77 123 4567`}
              required
            />
          </div>
        </div>
      </div>

      {/* Section 2: Multi-Line Shipping & Billing Address */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between border-b border-[#E2E8F2] pb-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#071B38]">
            2. Shipping &amp; Billing Address
          </h2>
          <span className="text-[11px] text-[#64748B]">Insured Brinks / Courier ready</span>
        </div>

        <div>
          <label
            htmlFor="cgx-address-1"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#0B43A8]" />
            Address Line 1 <span className="text-[#EA3943]">*</span>
          </label>
          <Input
            id="cgx-address-1"
            type="text"
            value={addressLine}
            onChange={(e) => setAddressLine(e.target.value)}
            placeholder="Street address, House / Building No. (e.g. No. 42, Galle Road)"
            required
          />
        </div>

        <div>
          <label
            htmlFor="cgx-address-2"
            className="mb-1.5 block text-xs font-semibold text-[#334155]"
          >
            Address Line 2{" "}
            <span className="font-normal text-[#94A3B8]">
              (Apartment, Suite, Floor, or Company — optional)
            </span>
          </label>
          <Input
            id="cgx-address-2"
            type="text"
            value={addressLine2}
            onChange={(e) => setAddressLine2(e.target.value)}
            placeholder="Apartment, Suite, Floor, or Company Name"
          />
        </div>

        <div>
          <label
            htmlFor="cgx-address-3"
            className="mb-1.5 block text-xs font-semibold text-[#334155]"
          >
            Address Line 3 / Landmark{" "}
            <span className="font-normal text-[#94A3B8]">(Area, District, or Landmark — optional)</span>
          </label>
          <Input
            id="cgx-address-3"
            type="text"
            value={addressLine3}
            onChange={(e) => setAddressLine3(e.target.value)}
            placeholder="Area, Suburb, or Nearby Delivery Landmark"
          />
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="cgx-city"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
            >
              <Building2 className="h-3.5 w-3.5 text-[#0B43A8]" />
              City / Town <span className="text-[#EA3943]">*</span>
            </label>
            <Input
              id="cgx-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Colombo / Anuradhapura"
              required
            />
          </div>

          <div>
            <label
              htmlFor="cgx-state"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
            >
              <Map className="h-3.5 w-3.5 text-[#64748B]" />
              State / Province
            </label>
            <Input
              id="cgx-state"
              type="text"
              value={stateProvince}
              onChange={(e) => setStateProvince(e.target.value)}
              placeholder="Western / North Central"
            />
          </div>

          <div>
            <label
              htmlFor="cgx-postal"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
            >
              <Hash className="h-3.5 w-3.5 text-[#64748B]" />
              Postal / ZIP Code
            </label>
            <Input
              id="cgx-postal"
              type="text"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="50000"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-[#EA3943]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B42318]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-[#16C784]/35 bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#065F46]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16C784]" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
        {onSkip ? (
          <Button
            type="button"
            variant="outline"
            onClick={onSkip}
            disabled={loading}
            className="h-11 border-[#CBD5E1] bg-white px-5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] hover:text-[#071B38]"
          >
            Skip for now — Set up later
          </Button>
        ) : (
          <span className="text-[11px] text-[#64748B]">
            Your address is encrypted and used only for verified CGX deliveries.
          </span>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="h-11 bg-gradient-to-r from-[#071B38] to-[#0B43A8] px-6 text-sm font-bold text-white shadow-sm hover:from-[#0B2A5B] hover:to-[#2878DB]"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving Details...
            </>
          ) : (
            <>
              {submitLabel}
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
