"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShoppingBag,
  Store,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowLeftRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CgxLogo } from "@/components/common/CgxLogo";
import { useAuth } from "@/hooks/useAuth";
import { apiRegisterUnified } from "@/features/auth/api/auth.api";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next");
  const { setSession } = useAuth();

  const [enableSellerShowroom, setEnableSellerShowroom] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [countryCode, setCountryCode] = useState("LK");
  const [businessName, setBusinessName] = useState("");
  const [city, setCity] = useState("Ratnapura");
  const [ngjaLicense, setNgjaLicense] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!agreed) return;
    setError(null);
    setLoading(true);

    try {
      const payload = await apiRegisterUnified({
        firstName,
        lastName,
        email,
        password,
        countryCode,
        enableSellerShowroom,
        ...(enableSellerShowroom
          ? {
              businessName,
              city,
              ngjaLicense: ngjaLicense.trim() || undefined,
            }
          : {}),
      });

      setSession(payload.user, payload.accessToken, payload.authProvider);

      if (nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//")) {
        router.push(nextUrl);
      } else if (payload.user.sellerBusiness && payload.user.activeMode === "seller") {
        router.push(`/seller/${payload.user.sellerBusiness.businessId}/dashboard`);
      } else {
        router.push("/buyer/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-3.5 text-center">
        <CgxLogo variant="emblem" className="mx-auto mb-2 h-11 w-auto" />
        <h1 className="font-serif-luxury text-2xl font-bold text-[#071B38]">
          Join Ceylon Gem Exchange
        </h1>
        <p className="mt-0.5 inline-flex items-center justify-center gap-1 text-[11px] font-medium text-[#087A60]">
          <ArrowLeftRight className="h-3 w-3" />
          One unified account — buy anytime &amp; unlock Seller Showroom under the same login
        </p>
      </div>

      {/* Unified Account Mode Picker */}
      <div className="mb-3.5 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setEnableSellerShowroom(false)}
          className={`flex flex-col items-center gap-1 rounded-xl border-2 px-3 py-2.5 text-center transition-all ${
            !enableSellerShowroom
              ? "border-[#0B43A8] bg-[#0B43A8]/6 text-[#0B43A8]"
              : "border-[#E2E8F2] bg-white text-[#3B4E6B] hover:border-[#0B43A8]/40"
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          <span className="text-xs font-bold">Buyer / Collector</span>
          <span className="text-[10px] text-[#64748B]">
            Buy &amp; bid now · Add Seller later
          </span>
        </button>

        <button
          type="button"
          onClick={() => setEnableSellerShowroom(true)}
          className={`flex flex-col items-center gap-1 rounded-xl border-2 px-3 py-2.5 text-center transition-all ${
            enableSellerShowroom
              ? "border-[#087A60] bg-[#087A60]/6 text-[#087A60]"
              : "border-[#E2E8F2] bg-white text-[#3B4E6B] hover:border-[#087A60]/40"
          }`}
        >
          <Store className="h-4 w-4" />
          <span className="text-xs font-bold">Buyer + Seller Showroom</span>
          <span className="text-[10px] text-[#64748B]">
            Buy from others &amp; sell your gems
          </span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">First name</label>
            <Input
              className="h-9"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Kasun"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Last name</label>
            <Input
              className="h-9"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Perera"
              required
            />
          </div>
        </div>

        {enableSellerShowroom && (
          <div className="space-y-2.5 rounded-xl border border-[#087A60]/25 bg-[#F0FDF9] p-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#071B38]">
                Showroom / Gem Business Name *
              </label>
              <Input
                className="h-9 bg-white"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Lanka Royal Gems (Pvt) Ltd"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#071B38]">
                  Gem Hub / City *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-[#CBD6E6] bg-white px-2 text-xs font-medium text-[#071B38] focus:outline-none focus:ring-2 focus:ring-[#087A60]"
                >
                  <option value="Ratnapura">Ratnapura</option>
                  <option value="Beruwala (China Fort)">Beruwala (China Fort)</option>
                  <option value="Colombo">Colombo</option>
                  <option value="Elahera">Elahera</option>
                  <option value="Balangoda">Balangoda</option>
                  <option value="Galle / Meetiyagoda">Galle / Meetiyagoda</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#071B38]">
                  NGJA License (Optional)
                </label>
                <Input
                  className="h-9 bg-white text-xs"
                  value={ngjaLicense}
                  onChange={(e) => setNgjaLicense(e.target.value)}
                  placeholder="NGJA-EXP-..."
                />
              </div>
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Email address</label>
          <Input
            className="h-9"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Password</label>
            <div className="relative">
              <Input
                className="h-9 pr-8"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 chars"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#071B38]"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Country</label>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="flex h-9 w-full rounded-md border border-[#CBD6E6] bg-white px-2.5 text-sm text-[#071B38] focus:outline-none focus:ring-2 focus:ring-[#0B43A8]"
            >
              <option value="LK">Sri Lanka</option>
              <option value="CH">Switzerland</option>
              <option value="JP">Japan</option>
              <option value="US">United States</option>
              <option value="AE">United Arab Emirates</option>
              <option value="GB">United Kingdom</option>
              <option value="SG">Singapore</option>
              <option value="TH">Thailand</option>
              <option value="HK">Hong Kong</option>
              <option value="IN">India</option>
              <option value="DE">Germany</option>
            </select>
          </div>
        </div>

        <label className="flex items-start gap-2 pt-0.5 cursor-pointer">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 rounded border-[#CBD6E6]"
            required
          />
          <span className="text-[11px] text-[#64748B]">
            I agree to the{" "}
            <Link href="/terms" className="font-medium text-[#0B43A8] hover:underline">
              Terms of Trade
            </Link>{" "}
            &amp; anti-shill-bidding compliance rules.
          </span>
        </label>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-[#EA3943]/35 bg-[#FEE2E2] p-2.5 text-xs font-medium text-[#991B1B]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button
          type="submit"
          size="md"
          disabled={loading}
          className={`w-full font-semibold ${
            enableSellerShowroom
              ? "bg-[#087A60] text-white hover:bg-[#06634D]"
              : "bg-[#0B43A8] text-white hover:bg-[#2878DB]"
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating Unified Account...
            </>
          ) : enableSellerShowroom ? (
            "Create Buyer + Seller Account"
          ) : (
            "Create Unified Buyer Account"
          )}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs text-[#64748B]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#0B43A8] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
