import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  TrendingUp, Package, Gavel, Clock, Users, DollarSign,
  Plus, ArrowRight, CheckCircle2, AlertCircle, Eye, Bell
} from "lucide-react";

const PENDING_APPROVALS = [
  { buyer: "Ravi Kumar (India)", gem: "Blue Sapphire 5.42ct", offerPrice: 17500, askPrice: 18500, timeLeft: "4h 30m" },
  { buyer: "John Smith (UK)", gem: "Cat's Eye 4.87ct", offerPrice: 9000, askPrice: 9400, timeLeft: "11h 15m" },
];

const AWAITING_CHECKOUT = [
  { buyer: "Mei Lin (Singapore)", gem: "Alexandrite 2.05ct", agreedPrice: 21000, reservedAt: "2h ago", id: "TRADE-004" },
];

const RECENT_SALES = [
  { gem: "Star Ruby 3.18ct", buyer: "Ahmed Al-Rashid (UAE)", amount: 12800, date: "Nov 25", status: "shipped" },
  { gem: "Padparadscha 1.95ct", buyer: "Emma Wagner (Germany)", amount: 30500, date: "Nov 23", status: "delivered" },
];

export default function SellerDashboardPage({ params }: { params: { businessId: string } }) {
  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Lanka Gems Ltd 💎</h1>
          <p className="text-sm text-[var(--text-secondary)]">Manage your gem inventory and trading operations</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="relative h-9 w-9 flex items-center justify-center rounded-md border border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]">
            <Bell className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[var(--color-danger)] text-[9px] font-bold text-white flex items-center justify-center">2</span>
          </button>
          <Link href={`/seller/${params.businessId}/listings`}>
            <Button size="sm" className="gap-2"><Plus className="h-4 w-4" />New Listing</Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Revenue", value: "$284K", sub: "This month", icon: DollarSign, color: "text-[var(--cgx-emerald)]", bg: "bg-[var(--cgx-emerald)]/10" },
          { label: "Active Listings", value: "47", sub: "24 auctions", icon: Package, color: "text-[var(--cgx-sapphire)]", bg: "bg-[var(--cgx-sapphire)]/10" },
          { label: "Pending Approvals", value: "2", sub: "Need action", icon: AlertCircle, color: "text-[var(--color-warning)]", bg: "bg-[var(--color-warning)]/10" },
          { label: "Team Members", value: "5", sub: "2 traders", icon: Users, color: "text-[var(--cgx-gold)]", bg: "bg-[var(--cgx-gold)]/15" },
        ].map(({ label, value, sub, icon: Icon, color, bg }) => (
          <Card key={label} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xl font-bold text-[var(--text-primary)] cgx-numeric">{value}</p>
                <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
                <p className="text-[10px] text-[var(--text-muted)]/70 mt-0.5">{sub}</p>
              </div>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${bg}`}>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Pending Approvals — high priority */}
      {PENDING_APPROVALS.length > 0 && (
        <div className="rounded-xl border border-[var(--color-warning)]/30 bg-[var(--color-warning)]/5 p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="h-4 w-4 text-[var(--color-warning)]" />
            <span className="text-sm font-semibold text-[var(--text-primary)]">Trading Approvals Required</span>
            <Badge variant="gold">{PENDING_APPROVALS.length} pending</Badge>
          </div>
          <div className="space-y-3">
            {PENDING_APPROVALS.map((approval) => (
              <div key={approval.buyer} className="flex items-center justify-between rounded-lg bg-white border border-[var(--border-subtle)] p-3 gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{approval.gem}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {approval.buyer} · Offer: <strong className="cgx-numeric">${approval.offerPrice.toLocaleString()}</strong>
                    {" "}(Ask: <span className="cgx-numeric">${approval.askPrice.toLocaleString()}</span>)
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0 text-xs text-[var(--text-muted)]">
                  <Clock className="h-3.5 w-3.5" />{approval.timeLeft}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="primary" className="text-xs">Approve</Button>
                  <Button size="sm" variant="outline" className="text-xs">Counter</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Awaiting Checkout */}
      {AWAITING_CHECKOUT.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <CardTitle>Awaiting Buyer Checkout</CardTitle>
              <Badge variant="emerald">{AWAITING_CHECKOUT.length}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {AWAITING_CHECKOUT.map((trade) => (
              <div key={trade.id} className="flex items-center justify-between rounded-lg border border-[var(--color-success)]/20 bg-[var(--color-success)]/5 p-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{trade.gem}</p>
                  <p className="text-xs text-[var(--text-muted)]">{trade.buyer} · Reserved {trade.reservedAt} · {trade.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold text-[var(--cgx-emerald)] cgx-numeric">${trade.agreedPrice.toLocaleString()}</p>
                  <p className="text-xs text-[var(--text-muted)]">Inventory reserved ✓</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Recent Sales */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Recent Sales</CardTitle>
            <Link href={`/seller/${params.businessId}/orders`} className="text-xs text-[var(--cgx-sapphire)] hover:underline flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {RECENT_SALES.map((sale) => (
                <div key={sale.gem} className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{sale.gem}</p>
                    <p className="text-xs text-[var(--text-muted)]">{sale.buyer} · {sale.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[var(--text-primary)] cgx-numeric">${sale.amount.toLocaleString()}</p>
                    <Badge variant={sale.status === "delivered" ? "emerald" : "default"} className="text-[10px] capitalize">{sale.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick actions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Add Listing", icon: Plus, href: `listings`, color: "bg-[var(--cgx-sapphire)] text-white" },
                { label: "Start Auction", icon: Gavel, href: `auctions`, color: "bg-[var(--cgx-midnight)] text-white" },
                { label: "Gem Passport", icon: CheckCircle2, href: `gem-passports`, color: "bg-[var(--cgx-emerald)] text-white" },
                { label: "Manage Team", icon: Users, href: `team`, color: "bg-[var(--cgx-gold)] text-[var(--cgx-midnight)]" },
                { label: "Analytics", icon: TrendingUp, href: `analytics`, color: "bg-[var(--cgx-ocean)] text-white" },
                { label: "Export Docs", icon: Eye, href: `export-documents`, color: "bg-purple-600 text-white" },
              ].map(({ label, icon: Icon, href, color }) => (
                <Link key={label} href={`/seller/${params.businessId}/${href}`}>
                  <button className={`w-full flex flex-col items-center justify-center gap-1.5 rounded-lg p-4 text-center ${color} hover:opacity-90 transition-opacity`}>
                    <Icon className="h-5 w-5" />
                    <span className="text-xs font-medium">{label}</span>
                  </button>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
