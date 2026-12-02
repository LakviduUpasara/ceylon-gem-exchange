"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ShoppingBag,
  Store,
  ShieldCheck,
  LogOut,
  PlusCircle,
  X,
  CheckCircle2,
  BadgeCheck,
  LayoutDashboard,
  Settings,
  Gavel,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import {
  apiActivateSellerShowroom,
  apiSwitchWorkspaceMode,
} from "@/features/auth/api/auth.api";

export function AccountMenuSwitcher() {
  const router = useRouter();
  const { isAuthenticated, user, accessToken, updateUser, setLocalMode, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Activate Seller Showroom form state (upgrades existing Buyer account on the SAME login!)
  const [businessName, setBusinessName] = useState("");
  const [city, setCity] = useState("Ratnapura");
  const [ngjaLicense, setNgjaLicense] = useState("");
  const [upgradeError, setUpgradeError] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isAuthenticated || !user || !accessToken) {
    return (
      <div className="hidden sm:flex items-center gap-2">
        <Link
          href="/login"
          className="inline-flex h-9 items-center justify-center rounded-md px-3.5 text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white transition-colors"
        >
          Sign In
        </Link>
        <Link href="/register">
          <Button
            size="sm"
            className="h-9 bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-4 text-xs font-bold tracking-wide text-[#071B38] shadow-md shadow-[#D4AF37]/20 hover:opacity-95"
          >
            Join Exchange
          </Button>
        </Link>
      </div>
    );
  }

  const initials = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() || "CG";
  const hasSeller = Boolean(user.sellerBusiness);
  const isSellerMode = hasSeller && user.activeMode === "seller";
  const isAdmin = user.platformRole === "admin" || user.platformRole === "super_admin";

  const handleModeSwitch = async (nextMode: "buyer" | "seller") => {
    if (nextMode === "seller" && !user.sellerBusiness) {
      setMenuOpen(false);
      setUpgradeOpen(true);
      return;
    }
    setSwitching(true);
    try {
      const updated = await apiSwitchWorkspaceMode(nextMode, accessToken);
      updateUser(updated);
      setMenuOpen(false);
      if (nextMode === "seller" && updated.sellerBusiness) {
        router.push(`/seller/${updated.sellerBusiness.businessId}/dashboard`);
      } else {
        router.push("/");
      }
    } catch {
      setLocalMode(nextMode);
      setMenuOpen(false);
    } finally {
      setSwitching(false);
    }
  };

  const handleActivateSeller = async (e: FormEvent) => {
    e.preventDefault();
    setUpgradeError(null);
    setUpgrading(true);
    try {
      const updated = await apiActivateSellerShowroom(
        {
          businessName: businessName.trim(),
          city: city.trim(),
          ngjaLicense: ngjaLicense.trim() || undefined,
        },
        accessToken
      );
      updateUser(updated);
      setUpgradeOpen(false);
      setBusinessName("");
      setNgjaLicense("");
      if (updated.sellerBusiness) {
        router.push(`/seller/${updated.sellerBusiness.businessId}/dashboard`);
      }
    } catch (err) {
      setUpgradeError(err instanceof Error ? err.message : "Could not activate Seller Showroom");
    } finally {
      setUpgrading(false);
    }
  };

  const handleSignOut = () => {
    logout();
    setMenuOpen(false);
    router.push("/");
  };

  return (
    <>
      <div ref={menuRef} className="relative hidden sm:flex items-center gap-2">
        {/* Instant 1-Click Buyer ⇄ Seller Switcher Pill when user has Seller Showroom */}
        {hasSeller && (
          <div className="hidden xl:inline-flex items-center rounded-lg border border-white/15 bg-white/5 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              disabled={switching}
              onClick={() => handleModeSwitch("buyer")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-all ${
                !isSellerMode
                  ? "bg-[#0B43A8] text-white shadow-xs"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <ShoppingBag className="h-3 w-3" />
              Buyer
            </button>
            <button
              type="button"
              disabled={switching}
              onClick={() => handleModeSwitch("seller")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-all ${
                isSellerMode
                  ? "bg-[#087A60] text-white shadow-xs"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <Store className="h-3 w-3" />
              Seller
            </button>
          </div>
        )}

        {/* Quick 1-Click My Trades & Bids Pill in Navbar */}
        <Link
          href="/my-trades"
          className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-[#E8CC6E] hover:border-[#D4AF37] hover:bg-white/10 transition-colors"
        >
          <Gavel className="h-3.5 w-3.5" />
          My Trades
        </Link>

        {/* User Profile Dropdown Trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          className="flex h-9 items-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-white/5 pl-1.5 pr-2.5 text-left text-white hover:border-[#D4AF37] hover:bg-white/10 transition-all"
        >
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-extrabold ${
              isSellerMode
                ? "bg-[#087A60] text-white"
                : isAdmin
                  ? "bg-[#D4AF37] text-[#071B38]"
                  : "bg-[#0B43A8] text-white"
            }`}
          >
            {initials}
          </span>
          <span className="max-w-[110px] truncate text-xs font-semibold">
            {user.firstName}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-[#B8D5F5]" />
        </button>

        {/* Dropdown Menu */}
        {menuOpen && (
          <div className="absolute right-0 top-12 z-50 w-72 overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#071B38] p-3 text-white shadow-2xl shadow-black/70">
            <div className="rounded-xl border border-white/10 bg-[#040F21]/85 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-bold text-white">
                  {user.firstName} {user.lastName}
                </p>
                <span className="rounded-full bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-bold uppercase text-[#E8CC6E]">
                  {isAdmin ? "Admin" : isSellerMode ? "Seller Mode" : "Buyer Mode"}
                </span>
              </div>
              <p className="truncate text-[11px] text-[#9BB2D1]">{user.email}</p>
              {user.sellerBusiness && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#16C784]">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {user.sellerBusiness.businessName} ({user.sellerBusiness.kybStatus})
                </p>
              )}
            </div>

            <div className="mt-2.5 space-y-1">
              <button
                type="button"
                onClick={() => handleModeSwitch("buyer")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  !isSellerMode
                    ? "bg-[#0B43A8]/30 text-white"
                    : "text-[#CBD9EE] hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag className="h-3.5 w-3.5 text-[#93C5FD]" />
                  Exchange Floor (Buy &amp; Bid)
                </span>
                {!isSellerMode && <CheckCircle2 className="h-3.5 w-3.5 text-[#16C784]" />}
              </button>

              <Link
                href="/my-trades"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center justify-between rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 px-3 py-2 text-xs font-bold text-[#F6E299] hover:bg-[#D4AF37]/25 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Gavel className="h-3.5 w-3.5 text-[#E8CC6E]" />
                  My Bids &amp; Accepted Trades
                </span>
              </Link>

              <Link
                href="/auctions"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#CBD9EE] hover:bg-white/10 hover:text-white transition-colors"
              >
                <Gavel className="h-3.5 w-3.5 text-[#E8CC6E]" />
                Live Trading Rooms
              </Link>

              <Link
                href="/settings"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-[#CBD9EE] hover:bg-white/10 hover:text-white transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Settings className="h-3.5 w-3.5 text-[#B8D5F5]" />
                  Account &amp; Shipping Settings
                </span>
                {!user.onboardingCompleted && (
                  <span className="rounded-full bg-[#D4AF37]/25 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#E8CC6E]">
                    Setup
                  </span>
                )}
              </Link>

              {hasSeller ? (
                <button
                  type="button"
                  onClick={() => handleModeSwitch("seller")}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    isSellerMode
                      ? "bg-[#087A60]/35 text-white"
                      : "text-[#CBD9EE] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Store className="h-3.5 w-3.5 text-[#16C784]" />
                    Seller Studio (List &amp; Approve)
                  </span>
                  {isSellerMode && <CheckCircle2 className="h-3.5 w-3.5 text-[#16C784]" />}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setUpgradeOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg border border-[#D4AF37]/35 bg-[#D4AF37]/12 px-3 py-2 text-xs font-bold text-[#F6E299] hover:bg-[#D4AF37]/20 transition-colors"
                >
                  <PlusCircle className="h-3.5 w-3.5 text-[#D4AF37]" />
                  Open Seller Showroom (Same Account)
                </button>
              )}

              {isAdmin && (
                <Link
                  href="/admin/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#E8CC6E] hover:bg-white/10"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Exchange Admin Dashboard
                </Link>
              )}
            </div>

            <div className="mt-2.5 border-t border-white/10 pt-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#FF9AA0] hover:bg-[#EA3943]/15"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Upgrade Existing Buyer Account to Seller Showroom Modal (No Second Login Needed!) */}
      {upgradeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040F21]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Open Seller Showroom on your unified account"
        >
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-white shadow-2xl">
            <div className="bg-[#071B38] p-5 text-white">
              <button
                type="button"
                onClick={() => setUpgradeOpen(false)}
                aria-label="Close modal"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E8CC6E]">
                <Store className="h-3.5 w-3.5" />
                Unified Account Upgrade
              </div>
              <h2 className="font-serif-luxury mt-1 text-xl font-bold text-white">
                Open Your Verified Seller Showroom
              </h2>
              <p className="mt-1 text-xs text-[#B8D5F5]">
                Keep buying from other dealers while unlocking Seller tools on your exact same
                login ({user.email}).
              </p>
            </div>

            <form onSubmit={handleActivateSeller} className="p-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#071B38]">
                  Gem Business / Showroom Name *
                </label>
                <Input
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Ratnapura Royal Sapphires (Pvt) Ltd"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#071B38]">
                    Trading Hub / City *
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#071B38]"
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
                  <label className="mb-1 block text-xs font-bold text-[#071B38]">
                    NGJA License (Optional)
                  </label>
                  <Input
                    value={ngjaLicense}
                    onChange={(e) => setNgjaLicense(e.target.value)}
                    placeholder="NGJA-EXP-2026-..."
                  />
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-[#E2E8F2] bg-[#F8F9FC] p-3 text-[11px] text-[#475569]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#087A60]" />
                You can switch freely between Buyer Mode and Seller Mode anytime. Self-bidding on
                your own listings is automatically blocked by CGX compliance rules.
              </div>

              {upgradeError && (
                <p className="rounded-lg bg-[#FEE2E2] px-3 py-2 text-xs font-semibold text-[#B91C1C]">
                  {upgradeError}
                </p>
              )}

              <Button
                type="submit"
                disabled={upgrading}
                className="h-10 w-full bg-[#087A60] text-xs font-bold text-white hover:bg-[#06634D]"
              >
                {upgrading ? "Activating Showroom..." : "Activate Seller Showroom on This Account"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
