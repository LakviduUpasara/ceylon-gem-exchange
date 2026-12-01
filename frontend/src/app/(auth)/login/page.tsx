import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign In | Ceylon Gem Exchange",
  description: "Sign in to your unified Buyer & Seller Ceylon Gem Exchange account.",
  robots: "noindex",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs text-[#64748B]">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
