import { Suspense } from "react";
import { SellerStudioDashboard } from "@/features/seller/components/SellerStudioDashboard";

export const instant = false;

export default function SellerStudioDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center bg-[#F5F7FB]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#087A60] border-t-transparent" />
        </div>
      }
    >
      <SellerStudioDashboard />
    </Suspense>
  );
}
