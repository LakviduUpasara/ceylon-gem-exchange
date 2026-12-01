import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = {
  title: "Join Ceylon Gem Exchange | Unified Buyer & Seller Account",
  description:
    "Create your unified Ceylon Gem Exchange account — buy, bid, and collect immediately, or open a Verified Sri Lankan Seller Showroom under the exact same login.",
  robots: "noindex",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs text-[#64748B]">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
