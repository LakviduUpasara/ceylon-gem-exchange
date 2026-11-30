"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Building2 } from "lucide-react";
import { CgxLogo } from "@/components/common/CgxLogo";

export default function RegisterPage() {
  const [accountType, setAccountType] = useState<"buyer" | "seller">("buyer");

  return (
    <div>
      <div className="mb-4 text-center">
        <CgxLogo variant="emblem" className="mx-auto mb-2 h-11 w-auto" />
        <h1 className="font-serif-luxury text-2xl font-bold text-[#071B38]">
          Join Ceylon Gem Exchange
        </h1>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Create your verified international trading account
        </p>
      </div>

      {/* Interactive Buyer / Seller Role Picker */}
      <div className="mb-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setAccountType("buyer")}
          className={`flex flex-col items-center gap-1 rounded-xl border-2 px-3 py-2.5 text-center transition-all ${
            accountType === "buyer"
              ? "border-[#0B43A8] bg-[#0B43A8]/6 text-[#0B43A8]"
              : "border-[#E2E8F2] bg-white text-[#3B4E6B] hover:border-[#0B43A8]/40"
          }`}
        >
          <User className="h-4 w-4" />
          <span className="text-xs font-semibold">Buyer</span>
          <span className="text-[10px] text-[#64748B]">Bid, negotiate &amp; collect</span>
        </button>

        <button
          type="button"
          onClick={() => setAccountType("seller")}
          className={`flex flex-col items-center gap-1 rounded-xl border-2 px-3 py-2.5 text-center transition-all ${
            accountType === "seller"
              ? "border-[#087A60] bg-[#087A60]/6 text-[#087A60]"
              : "border-[#E2E8F2] bg-white text-[#3B4E6B] hover:border-[#087A60]/40"
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span className="text-xs font-semibold">Seller Business</span>
          <span className="text-[10px] text-[#64748B]">List, auction &amp; export</span>
        </button>
      </div>

      <form className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">First name</label>
            <Input className="h-9" placeholder="Kasun" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Last name</label>
            <Input className="h-9" placeholder="Perera" required />
          </div>
        </div>

        {accountType === "seller" && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">
              Gem Business / Export Company Name
            </label>
            <Input className="h-9" placeholder="Lanka Royal Gems (Pvt) Ltd" required />
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Email address</label>
          <Input className="h-9" type="email" placeholder="you@example.com" required />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Password</label>
            <Input className="h-9" type="password" placeholder="Min. 8 chars" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B4E6B]">Country</label>
            <select className="flex h-9 w-full rounded-md border border-[#CBD6E6] bg-white px-2.5 text-sm text-[#071B38] focus:outline-none focus:ring-2 focus:ring-[#0B43A8]">
              <option value="LK">Sri Lanka</option>
              <option value="US">United States</option>
              <option value="GB">United Kingdom</option>
              <option value="SG">Singapore</option>
              <option value="AE">United Arab Emirates</option>
              <option value="JP">Japan</option>
              <option value="CH">Switzerland</option>
              <option value="DE">Germany</option>
            </select>
          </div>
        </div>

        <label className="flex items-start gap-2 pt-0.5 cursor-pointer">
          <input type="checkbox" className="mt-0.5 rounded border-[#CBD6E6]" required />
          <span className="text-[11px] text-[#64748B]">
            I agree to the{" "}
            <Link href="/terms" className="font-medium text-[#0B43A8] hover:underline">
              Terms of Trade
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-medium text-[#0B43A8] hover:underline">
              Privacy Policy
            </Link>
          </span>
        </label>

        <Button
          type="submit"
          size="md"
          className={`w-full font-semibold ${
            accountType === "seller"
              ? "bg-[#087A60] text-white hover:bg-[#06634D]"
              : "bg-[#0B43A8] text-white hover:bg-[#2878DB]"
          }`}
        >
          {accountType === "seller" ? "Register Seller Workspace" : "Create Buyer Account"}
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
