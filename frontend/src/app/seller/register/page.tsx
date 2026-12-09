"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Store,
  CheckCircle2,
  ShieldCheck,
  Building2,
  MapPin,
  FileBadge2,
  Video,
  Package,
  ArrowLeftRight,
  ArrowRight,
  ChevronRight,
  Loader2,
  AlertCircle,
  Sparkles,
  IdCard,
  BriefcaseBusiness,
  Upload,
  UserCheck,
} from "lucide-react";
import type { SellerVerificationType } from "@cgx/shared";
import { PublicHeader } from "@/components/layout/header/PublicHeader";
import { RequireAuthGuard } from "@/features/auth/components/RequireAuthGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { apiActivateSellerShowroom } from "@/features/auth/api/auth.api";

const TRADING_HUBS = [
  "Ratnapura",
  "Colombo",
  "Beruwala",
  "Elahera",
  "Balangoda",
  "Pelmadulla",
  "Kandy",
  "Galle",
  "Rakwana",
  "Okkampitiya",
  "International Hub",
];

const BUSINESS_LEGAL_TYPES = [
  "Private Limited (Pvt Ltd)",
  "Sole Proprietorship",
  "Partnership",
  "Public Limited (PLC)",
  "International Gem Trading Company",
];

const SPECIALTY_TAGS = [
  "Blue Sapphire",
  "Padparadscha",
  "Ceylon Ruby",
  "Cat's Eye",
  "Alexandrite",
  "Spinel",
  "Yellow Sapphire",
  "Moonstone",
];

function SellerRegisterContent() {
  const router = useRouter();
  const { user, accessToken, updateUser } = useAuth();

  const [businessName, setBusinessName] = useState("");
  const [city, setCity] = useState("Ratnapura");
  const [ngjaLicense, setNgjaLicense] = useState("");

  // Section 2: Legal Identity Verification — BR (Business Registration) OR Individual NIC
  const [verificationType, setVerificationType] = useState<SellerVerificationType>("br");
  const [brNumber, setBrNumber] = useState("");
  const [businessLegalType, setBusinessLegalType] = useState(BUSINESS_LEGAL_TYPES[0]);
  const [brDocumentName, setBrDocumentName] = useState<string | null>(null);

  const [nicNumber, setNicNumber] = useState("");
  const [legalFullName, setLegalFullName] = useState(
    user ? `${user.firstName} ${user.lastName}`.trim() : ""
  );
  const [nicFrontName, setNicFrontName] = useState<string | null>(null);
  const [nicBackName, setNicBackName] = useState<string | null>(null);

  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([
    "Blue Sapphire",
    "Padparadscha",
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.sellerBusiness) {
      router.replace(`/seller/${user.sellerBusiness.businessId}/dashboard`);
    }
  }, [user, router]);

  if (!user || !accessToken) return null;

  if (user.sellerBusiness) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F7FB]">
        <PublicHeader />
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#087A60]" />
        </div>
      </div>
    );
  }

  const toggleSpecialty = (tag: string) => {
    setSelectedSpecialties((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleFileSelect = (
    e: ChangeEvent<HTMLInputElement>,
    setter: (fileName: string | null) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setter(file.name);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (verificationType === "br" && brNumber.trim().length < 3) {
      setError("Please enter your valid Business Registration (BR) number.");
      return;
    }
    if (verificationType === "nic") {
      if (nicNumber.trim().length < 7) {
        setError("Please enter a valid National ID Card (NIC) or Passport number.");
        return;
      }
      if (legalFullName.trim().length < 3) {
        setError("Please enter your full legal name as printed on your NIC / ID Card.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const updated = await apiActivateSellerShowroom(
        {
          businessName: businessName.trim(),
          city: city.trim(),
          ngjaLicense: ngjaLicense.trim() || undefined,
          verificationType,
          brNumber: verificationType === "br" ? brNumber.trim() : undefined,
          businessLegalType: verificationType === "br" ? businessLegalType : undefined,
          nicNumber: verificationType === "nic" ? nicNumber.trim() : undefined,
          legalFullName: verificationType === "nic" ? legalFullName.trim() : undefined,
        },
        accessToken
      );
      updateUser(updated);
      if (updated.sellerBusiness) {
        router.replace(`/seller/${updated.sellerBusiness.businessId}/dashboard`);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not activate your Seller Showroom. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const initials = `${user.firstName?.[0] ?? "C"}${user.lastName?.[0] ?? "G"}`.toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-[#071B38]">
      {/* Real CGX Navbar */}
      <PublicHeader />

      {/* Full-Width Stepper Bar */}
      <div className="border-b border-[#E2E8F2] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <nav
            aria-label="Seller showroom registration progress"
            className="flex items-center gap-2 text-xs"
          >
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#087A60]">
              <CheckCircle2 className="h-4 w-4 text-[#16C784]" />
              <span>1. Unified Account Active</span>
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#087A60] px-3 py-1 font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8CC6E]" />
              <span>2. Seller Showroom &amp; BR / NIC Verification</span>
            </span>
            <ChevronRight className="hidden h-3.5 w-3.5 text-[#CBD5E1] sm:block" />
            <span className="hidden font-medium text-[#64748B] sm:inline">
              3. Publish Gems &amp; Go Live
            </span>
          </nav>

          <Link
            href="/"
            className="text-xs font-semibold text-[#475569] hover:text-[#0B43A8] transition-colors"
          >
            Back to Exchange Home
          </Link>
        </div>
      </div>

      {/* Full-Screen 2-Column Seller Registration Workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_370px] lg:items-start">
          {/* LEFT MAIN COLUMN: Clear, Spacious Seller Showroom Registration Form */}
          <section className="rounded-2xl border border-[#DCE5F2] bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F2] pb-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#087A60] to-[#071B38] text-[#E8CC6E] shadow-xs">
                  <Store className="h-6 w-6" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#087A60]">
                    Same Login · KYB / KYC Verified Trading
                  </span>
                  <h1 className="font-serif-luxury mt-1 text-2xl font-bold text-[#071B38]">
                    Open Your Verified Seller Showroom
                  </h1>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Register with your Business Registration (BR) or National ID Card (NIC) to list
                    certified gemstones and host live video auctions.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Section 1: Showroom Identity */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E2E8F2] pb-2">
                  <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#071B38]">
                    1. Showroom &amp; Trading Hub Details
                  </h2>
                  <span className="text-[11px] text-[#64748B]">Displayed to global buyers</span>
                </div>

                <div>
                  <label
                    htmlFor="seller-reg-name"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
                  >
                    <Building2 className="h-3.5 w-3.5 text-[#087A60]" />
                    Showroom / Gem Shop Name <span className="text-[#EA3943]">*</span>
                  </label>
                  <Input
                    id="seller-reg-name"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Ratnapura Royal Sapphires (Pvt) Ltd"
                    className="h-11"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="seller-reg-city"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#087A60]" />
                      Primary Trading Hub / City <span className="text-[#EA3943]">*</span>
                    </label>
                    <select
                      id="seller-reg-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="flex h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#071B38] focus:border-[#087A60] focus:outline-none focus:ring-2 focus:ring-[#087A60]/15"
                    >
                      {TRADING_HUBS.map((hub) => (
                        <option key={hub} value={hub}>
                          {hub}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="seller-reg-ngja"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
                    >
                      <FileBadge2 className="h-3.5 w-3.5 text-[#D4AF37]" />
                      NGJA Dealer / Export License{" "}
                      <span className="font-normal text-[#94A3B8]">(Optional)</span>
                    </label>
                    <Input
                      id="seller-reg-ngja"
                      type="text"
                      value={ngjaLicense}
                      onChange={(e) => setNgjaLicense(e.target.value)}
                      placeholder="e.g. NGJA-EXP-2026-884"
                      className="h-11"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Legal Verification — BR (Business Registration) OR Individual NIC */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E2E8F2] pb-2">
                  <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#071B38]">
                    2. Legal Identity Verification (BR or NIC)
                  </h2>
                  <span className="text-[11px] font-semibold text-[#087A60]">
                    Required for Escrow payouts
                  </span>
                </div>

                {/* 2-Mode Seller Entity Selector */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVerificationType("br");
                      setError(null);
                    }}
                    className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                      verificationType === "br"
                        ? "border-[#087A60] bg-[#ECFDF5]/60 shadow-2xs"
                        : "border-[#DCE5F2] bg-white hover:border-[#087A60]/40"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        verificationType === "br"
                          ? "bg-[#087A60] text-white"
                          : "bg-[#F1F5FA] text-[#475569]"
                      }`}
                    >
                      <BriefcaseBusiness className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#071B38]">
                        Registered Business (BR)
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                        Have a Sri Lankan BR (Pvt Ltd, Sole Proprietorship, or Partnership).
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setVerificationType("nic");
                      setError(null);
                    }}
                    className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                      verificationType === "nic"
                        ? "border-[#0B43A8] bg-[#EFF6FF]/70 shadow-2xs"
                        : "border-[#DCE5F2] bg-white hover:border-[#0B43A8]/40"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        verificationType === "nic"
                          ? "bg-[#0B43A8] text-white"
                          : "bg-[#F1F5FA] text-[#475569]"
                      }`}
                    >
                      <IdCard className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#071B38]">
                        Individual Seller (NIC / ID Card)
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                        No BR yet — register using your National ID Card (NIC) or Passport.
                      </p>
                    </div>
                  </button>
                </div>

                {/* Conditional Fields: BR Details vs Individual NIC Details */}
                {verificationType === "br" ? (
                  <div className="space-y-4 rounded-2xl border border-[#087A60]/25 bg-[#F8FCFA] p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="seller-br-number"
                          className="mb-1.5 block text-xs font-semibold text-[#334155]"
                        >
                          Business Registration (BR) Number{" "}
                          <span className="text-[#EA3943]">*</span>
                        </label>
                        <Input
                          id="seller-br-number"
                          type="text"
                          value={brNumber}
                          onChange={(e) => setBrNumber(e.target.value)}
                          placeholder="e.g. PV-00248192 or W/148290"
                          className="h-11 bg-white"
                          required
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="seller-legal-type"
                          className="mb-1.5 block text-xs font-semibold text-[#334155]"
                        >
                          Business Entity Type <span className="text-[#EA3943]">*</span>
                        </label>
                        <select
                          id="seller-legal-type"
                          value={businessLegalType}
                          onChange={(e) => setBusinessLegalType(e.target.value)}
                          className="flex h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#071B38] focus:border-[#087A60] focus:outline-none"
                        >
                          {BUSINESS_LEGAL_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <p className="mb-1.5 text-xs font-semibold text-[#334155]">
                        Upload BR Certificate Copy{" "}
                        <span className="font-normal text-[#64748B]">
                          (JPG, PNG, or PDF — speeds up Verified Dealer badge)
                        </span>
                      </p>
                      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#087A60]/45 bg-white px-4 py-3 text-xs font-semibold text-[#087A60] hover:bg-[#ECFDF5] transition-colors">
                        <span className="inline-flex items-center gap-2 truncate">
                          <Upload className="h-4 w-4 shrink-0" />
                          {brDocumentName ? (
                            <span className="text-[#065F46]">
                              Attached: {brDocumentName}
                            </span>
                          ) : (
                            <span>Click to attach BR Certificate scan</span>
                          )}
                        </span>
                        <span className="shrink-0 rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-bold">
                          Browse
                        </span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileSelect(e, setBrDocumentName)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 rounded-2xl border border-[#0B43A8]/25 bg-[#F8FAFF] p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="seller-nic-number"
                          className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
                        >
                          <IdCard className="h-3.5 w-3.5 text-[#0B43A8]" />
                          National ID (NIC) / Passport No.{" "}
                          <span className="text-[#EA3943]">*</span>
                        </label>
                        <Input
                          id="seller-nic-number"
                          type="text"
                          value={nicNumber}
                          onChange={(e) => setNicNumber(e.target.value)}
                          placeholder="e.g. 199612345678 or 961234567V"
                          className="h-11 bg-white"
                          required
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="seller-legal-name"
                          className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#334155]"
                        >
                          <UserCheck className="h-3.5 w-3.5 text-[#0B43A8]" />
                          Full Legal Name (as on NIC) <span className="text-[#EA3943]">*</span>
                        </label>
                        <Input
                          id="seller-legal-name"
                          type="text"
                          value={legalFullName}
                          onChange={(e) => setLegalFullName(e.target.value)}
                          placeholder="Full name printed on National ID"
                          className="h-11 bg-white"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-[#0B43A8]/40 bg-white px-3.5 py-3 text-xs font-semibold text-[#0B43A8] hover:bg-[#EFF6FF] transition-colors">
                        <span className="inline-flex items-center gap-2 truncate">
                          <Upload className="h-4 w-4 shrink-0" />
                          {nicFrontName ? (
                            <span className="text-[#065F46] truncate">{nicFrontName}</span>
                          ) : (
                            <span>NIC Front Photo</span>
                          )}
                        </span>
                        <span className="shrink-0 rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold">
                          Upload
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileSelect(e, setNicFrontName)}
                          className="hidden"
                        />
                      </label>

                      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-[#0B43A8]/40 bg-white px-3.5 py-3 text-xs font-semibold text-[#0B43A8] hover:bg-[#EFF6FF] transition-colors">
                        <span className="inline-flex items-center gap-2 truncate">
                          <Upload className="h-4 w-4 shrink-0" />
                          {nicBackName ? (
                            <span className="text-[#065F46] truncate">{nicBackName}</span>
                          ) : (
                            <span>NIC Back Photo</span>
                          )}
                        </span>
                        <span className="shrink-0 rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold">
                          Upload
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileSelect(e, setNicBackName)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Section 3: Gemstone Specialties */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#E2E8F2] pb-2">
                  <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#071B38]">
                    3. Primary Gemstone Specialties
                  </h2>
                  <span className="text-[11px] text-[#64748B]">Select varieties you trade</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {SPECIALTY_TAGS.map((tag) => {
                    const active = selectedSpecialties.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleSpecialty(tag)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                          active
                            ? "border-[#087A60] bg-[#ECFDF5] text-[#065F46] shadow-2xs"
                            : "border-[#DCE5F2] bg-[#F8FAFD] text-[#475569] hover:border-[#087A60]/40"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Compliance & Unified Mode Notice */}
              <div className="flex items-start gap-3 rounded-xl border border-[#087A60]/25 bg-[#F4FBF8] p-4 text-xs text-[#065F46]">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#087A60]" />
                <div className="space-y-1">
                  <p className="font-bold text-[#071B38]">
                    Zero-Scam KYB / KYC &amp; Anti-Shill Protection
                  </p>
                  <p className="leading-relaxed text-[#334155]">
                    Your BR or NIC document is strictly confidential and used only for CGX Seller
                    Verification &amp; Escrow bank payouts. Self-bidding on your own listings is
                    automatically blocked.
                  </p>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-[#EA3943]/30 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B42318]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <Link href="/">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 w-full sm:w-auto border-[#CBD5E1] px-5 text-xs font-semibold text-[#475569]"
                  >
                    Cancel &amp; Return
                  </Button>
                </Link>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="h-11 bg-gradient-to-r from-[#071B38] to-[#087A60] px-7 text-sm font-bold text-white shadow-sm hover:opacity-95"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Activating Seller Showroom...
                    </>
                  ) : (
                    <>
                      Activate Seller Showroom &amp; Enter Studio
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </section>

          {/* RIGHT SIDEBAR: Account Owner Card & Seller Studio Benefits */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-[#071B38]/15 bg-gradient-to-br from-[#040F21] via-[#071B38] to-[#083B33] p-5 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E8CC6E]">
                  Showroom Owner Account
                </span>
                <Sparkles className="h-4 w-4 text-[#E8CC6E]" />
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37]/20 text-xs font-extrabold text-[#E8CC6E]">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="truncate text-xs text-[#B8D5F5]">{user.email}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#9BB4D8]">Verification Track</span>
                  <span className="font-semibold text-[#E8CC6E]">
                    {verificationType === "br" ? "Company BR (KYB)" : "Individual NIC (KYC)"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9BB4D8]">Buyer Privileges</span>
                  <span className="font-semibold text-[#8EE6C1]">Kept 100% Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9BB4D8]">Seller Studio Access</span>
                  <span className="font-semibold text-white">Instant Activation</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE5F2] bg-white p-5 shadow-xs">
              <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#071B38]">
                Why BR or NIC Verification Matters
              </h2>
              <ul className="mt-3.5 space-y-3 text-xs text-[#475569]">
                <li className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#087A60]">
                    <Package className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#071B38]">
                      Verified Badge for Global Buyers
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                      International collectors trust verified BR companies and NIC-verified Sri
                      Lankan dealers for high-value gem purchases.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FEF7E0] text-[#9A7414]">
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#071B38]">
                      Direct Bank &amp; Escrow Settlements
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                      Required to release USD/LKR Escrow payouts directly to your company or
                      personal bank account.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#EA3943]">
                    <Video className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#071B38]">
                      Live Camera Gem Broadcast Desk
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                      Stream live daylight stone inspections with 2.2× macro zoom &amp; audio.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function SellerRegisterPage() {
  return (
    <RequireAuthGuard requiredRole="buyer">
      <SellerRegisterContent />
    </RequireAuthGuard>
  );
}
