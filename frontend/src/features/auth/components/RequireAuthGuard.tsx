"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Lock, ShieldAlert, Store, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

interface RequireAuthGuardProps {
  children: ReactNode;
  requiredRole?: "buyer" | "seller" | "admin";
}

export function RequireAuthGuard({ children, requiredRole = "buyer" }: RequireAuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isHydrated, isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${nextParam}`);
    }
  }, [isHydrated, isAuthenticated, pathname, router]);

  if (!isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#040F21] text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-[#D4AF37]" />
          <p className="text-xs font-semibold tracking-wider text-[#B8D5F5]">
            Verifying Exchange Session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const loginHref = pathname ? `/login?next=${encodeURIComponent(pathname)}` : "/login";
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#040F21] px-4 text-white">
        <div className="max-w-md w-full rounded-3xl border border-[#D4AF37]/35 bg-[#071B38] p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D4AF37]/15 text-[#E8CC6E]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-serif-luxury mt-4 text-2xl font-bold text-white">
            Sign In Required
          </h1>
          <p className="mt-2 text-sm text-[#B8D5F5]">
            Please sign in to your verified Ceylon Gem Exchange account to access trading portals,
            bidding, and escrow workspaces.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link href={loginHref}>
              <Button className="w-full sm:w-auto bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-6 text-xs font-bold text-[#071B38]">
                Sign In Now
              </Button>
            </Link>
            <Link href="/register">
              <Button
                variant="outline"
                className="w-full sm:w-auto border-white/25 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 hover:text-white"
              >
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (requiredRole === "seller" && !user.sellerBusiness) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#040F21] px-4 text-white">
        <div className="max-w-md w-full rounded-3xl border border-[#D4AF37]/35 bg-[#071B38] p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#087A60]/20 text-[#16C784]">
            <Store className="h-6 w-6" />
          </div>
          <h1 className="font-serif-luxury mt-4 text-2xl font-bold text-white">
            Seller Showroom Not Activated
          </h1>
          <p className="mt-2 text-sm text-[#B8D5F5]">
            Your unified account is currently in Buyer Mode. Activate your Seller Showroom from the
            top account menu to access the Seller Studio.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/buyer/dashboard">
              <Button className="bg-[#0B43A8] text-xs font-bold text-white hover:bg-[#2878DB]">
                Go to Buyer Dashboard
              </Button>
            </Link>
            <Link href="/">
              <Button
                variant="outline"
                className="border-white/25 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 hover:text-white"
              >
                Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (
    requiredRole === "admin" &&
    user.platformRole !== "admin" &&
    user.platformRole !== "super_admin"
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#040F21] px-4 text-white">
        <div className="max-w-md w-full rounded-3xl border border-[#EA3943]/40 bg-[#071B38] p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EA3943]/15 text-[#FF8A90]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-serif-luxury mt-4 text-2xl font-bold text-white">
            Admin Access Restricted
          </h1>
          <p className="mt-2 text-sm text-[#B8D5F5]">
            This governance portal is restricted to authorized Ceylon Gem Exchange administrators.
          </p>
          <div className="mt-6 flex justify-center">
            <Link href="/buyer/dashboard">
              <Button className="bg-[#D4AF37] text-xs font-bold text-[#071B38]">
                Return to My Workspace
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
