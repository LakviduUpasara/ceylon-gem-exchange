import { Suspense, type ReactNode } from "react";
import { SellerHeader } from "@/components/layout/header/SellerHeader";
import { RequireAuthGuard } from "@/features/auth/components/RequireAuthGuard";

export default function SellerBusinessLayout({
  children,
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
      <RequireAuthGuard requiredRole="seller">
        <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-[#071B38]">
          <SellerHeader />
          <main className="flex-1">{children}</main>
        </div>
      </RequireAuthGuard>
    </Suspense>
  );
}
