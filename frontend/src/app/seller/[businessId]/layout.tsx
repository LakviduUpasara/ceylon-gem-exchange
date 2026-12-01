import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { CgxLogo } from "@/components/common/CgxLogo";
import { getSellerNavItems } from "@/config/navigation.config";
import { RequireAuthGuard } from "@/features/auth/components/RequireAuthGuard";

async function SellerBusinessShell({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ businessId: string }>;
}) {
  const { businessId } = await params;
  const navItems = getSellerNavItems(businessId);

  return (
    <RequireAuthGuard requiredRole="seller">
      <div className="min-h-screen flex bg-[#F8FAFD] text-[#071B38]">
        <aside className="hidden lg:flex w-64 flex-col border-r border-white/10 bg-[#040F21] p-4 text-white">
          <Link href="/" className="group mb-6 block px-1">
            <CgxLogo variant="portal" subtitle={businessId} />
          </Link>
          <nav className="flex flex-col gap-1 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm text-[#CBD9EE] hover:bg-white/10 hover:text-white transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="flex-1 flex flex-col">
          <header className="h-15 border-b border-[#E2E8F2] bg-white px-6 flex items-center justify-between">
            <span className="text-sm font-semibold text-[#071B38]">
              Multi-Tenant Seller Business Portal
            </span>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="text-xs font-semibold text-[#0B43A8] hover:underline"
              >
                Switch to Exchange Floor
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#087A60]/25 bg-[#087A60]/10 px-3 py-1 text-xs font-semibold text-[#087A60]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Tenant Scoped
              </span>
            </div>
          </header>
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </RequireAuthGuard>
  );
}

export default function SellerBusinessLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ businessId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#040F21]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#D4AF37] border-t-transparent" />
        </div>
      }
    >
      <SellerBusinessShell params={params}>{children}</SellerBusinessShell>
    </Suspense>
  );
}
