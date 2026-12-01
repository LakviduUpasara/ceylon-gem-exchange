"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, MapPin, ShieldCheck, UserCheck } from "lucide-react";
import { PublicHeader } from "@/components/layout/header/PublicHeader";
import { RequireAuthGuard } from "@/features/auth/components/RequireAuthGuard";
import { ContactAddressForm } from "@/features/auth/components/ContactAddressForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";

function SettingsContent() {
  const { user, accessToken, authProvider, setSession } = useAuth();

  if (!user || !accessToken) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-[#071B38]">
      <PublicHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/"
              className="mb-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0B43A8] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Exchange Home
            </Link>
            <h1 className="font-serif-luxury text-2xl font-bold text-[#071B38]">
              Account &amp; Shipping Settings
            </h1>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Manage your verified phone number and multi-line delivery address for CGX trades and
              insured shipments.
            </p>
          </div>

          <Badge
            variant={user.onboardingCompleted ? "emerald" : "gold"}
            className="px-3 py-1 text-xs"
          >
            {user.onboardingCompleted ? (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Contact &amp; Address Complete
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                Address Setup Pending
              </span>
            )}
          </Badge>
        </div>

        <div className="space-y-6">
          {/* Verified Member Identity */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-bold text-[#071B38]">
                <UserCheck className="h-4 w-4 text-[#0B43A8]" />
                Verified Account Identity
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
              <div className="rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Account Holder
                </p>
                <p className="mt-1 font-bold text-[#071B38]">
                  {user.firstName} {user.lastName}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Email Address
                </p>
                <p className="mt-1 font-bold text-[#071B38]">{user.email}</p>
              </div>
              <div className="rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Account Access
                </p>
                <p className="mt-1 inline-flex items-center gap-1 font-bold text-[#087A60]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {user.sellerBusiness ? "Unified Buyer + Seller" : "Verified Exchange Member"}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Multi-Line Shipping & Contact Form */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-bold text-[#071B38]">
                <MapPin className="h-4 w-4 text-[#0B43A8]" />
                Default Contact &amp; Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ContactAddressForm
                user={user}
                accessToken={accessToken}
                submitLabel="Save Contact & Address"
                showSuccessBanner
                onSuccess={(updatedUser) => {
                  setSession(updatedUser, accessToken, authProvider ?? "supabase");
                }}
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default function AccountSettingsPage() {
  return (
    <RequireAuthGuard requiredRole="buyer">
      <SettingsContent />
    </RequireAuthGuard>
  );
}
