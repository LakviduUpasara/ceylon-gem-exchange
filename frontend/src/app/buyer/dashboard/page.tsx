"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  Gavel, Package, Heart,
  Clock, ArrowRight, Bell
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const ACTIVE_BIDS = [
  { gem: "Royal Blue Sapphire 5.42ct", currentBid: 18500, myBid: 17000, status: "outbid", endsIn: "2h 14m" },
  { gem: "Cat's Eye Chrysoberyl 4.87ct", currentBid: 9400, myBid: 9400, status: "winning", endsIn: "5h 32m" },
];

const ACTIVE_OFFERS = [
  { gem: "Padparadscha Sapphire 1.95ct", myOffer: 28000, askPrice: 31000, status: "pending", dealer: "Lanka Gems Ltd" },
  { gem: "Red Spinel 3.42ct", myOffer: 8500, askPrice: 8900, status: "countered", dealer: "Ratna Exports" },
];

const RECENT_ORDERS = [
  { id: "CGX-2024-001", gem: "Star Ruby 3.18ct", amount: 12800, status: "shipped", date: "Nov 25, 2024" },
  { id: "CGX-2024-002", gem: "Alexandrite 2.05ct", amount: 22000, status: "delivered", date: "Nov 20, 2024" },
];

const WATCHLIST = [
  { name: "Ceylon Spinel 4.5ct", price: 6800, change: "+3.2%", up: true },
  { name: "Yellow Sapphire 6.1ct", price: 7200, change: "-1.1%", up: false },
  { name: "Moonstone 8ct", price: 2400, change: "+0.5%", up: true },
];

export default function BuyerDashboardPage() {
  const { user } = useAuth();
  const displayName = user ? `${user.firstName} ${user.lastName}`.trim() : "Collector";

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Track your verified bids, direct offers &amp; escrow orders
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="relative h-9 w-9 flex items-center justify-center rounded-md border border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]">
            <Bell className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[var(--color-danger)] text-[9px] font-bold text-white flex items-center justify-center">3</span>
          </button>
          <Link href="/marketplace">
            <Button size="sm">Browse Gems</Button>
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Active Bids", value: "2", icon: Gavel, color: "text-[var(--cgx-sapphire)]", bg: "bg-[var(--cgx-sapphire)]/10" },
          { label: "Open Offers", value: "2", icon: ArrowRight, color: "text-[var(--cgx-emerald)]", bg: "bg-[var(--cgx-emerald)]/10" },
          { label: "Total Orders", value: "5", icon: Package, color: "text-[var(--cgx-gold)]", bg: "bg-[var(--cgx-gold)]/15" },
          { label: "Watchlist", value: "3", icon: Heart, color: "text-[var(--color-danger)]", bg: "bg-[var(--color-danger)]/10" },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="p-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${bg}`}>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <div>
                <p className="text-xl font-bold text-[var(--text-primary)] cgx-numeric">{value}</p>
                <p className="text-xs text-[var(--text-muted)]">{label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Active Bids */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Active Bids</CardTitle>
            <Link href="/buyer/bids" className="text-xs text-[var(--cgx-sapphire)] hover:underline flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {ACTIVE_BIDS.map((bid) => (
                <div key={bid.gem} className={`rounded-lg border p-3 ${bid.status === "winning" ? "border-[var(--color-success)]/30 bg-[var(--color-success)]/5" : "border-[var(--color-danger)]/30 bg-[var(--color-danger)]/5"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--text-primary)] line-clamp-1">{bid.gem}</p>
                    <Badge variant={bid.status === "winning" ? "emerald" : "danger"} className="shrink-0 text-[10px]">
                      {bid.status === "winning" ? "✓ Winning" : "↑ Outbid"}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>Your bid: <strong className="text-[var(--text-primary)] cgx-numeric">${bid.myBid.toLocaleString()}</strong></span>
                    <span>Current: <strong className="text-[var(--text-primary)] cgx-numeric">${bid.currentBid.toLocaleString()}</strong></span>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />{bid.endsIn}
                    </div>
                  </div>
                  {bid.status === "outbid" && (
                    <Button size="sm" variant="primary" className="mt-2 w-full text-xs">Raise Bid</Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Offers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Trade Offers</CardTitle>
            <Link href="/buyer/offers" className="text-xs text-[var(--cgx-sapphire)] hover:underline flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {ACTIVE_OFFERS.map((offer) => (
                <div key={offer.gem} className="rounded-lg border border-[var(--border-subtle)] p-3 hover:border-[var(--cgx-sapphire)]/30 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--text-primary)] line-clamp-1">{offer.gem}</p>
                    <Badge variant={offer.status === "pending" ? "secondary" : "gold"} className="shrink-0 text-[10px] capitalize">
                      {offer.status}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">via {offer.dealer}</p>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Your offer: <strong className="text-[var(--text-primary)] cgx-numeric">${offer.myOffer.toLocaleString()}</strong></span>
                    <span className="text-[var(--text-muted)]">Ask: <strong className="text-[var(--text-primary)] cgx-numeric">${offer.askPrice.toLocaleString()}</strong></span>
                  </div>
                  {offer.status === "countered" && (
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" variant="primary" className="flex-1 text-xs">Accept Counter</Button>
                      <Button size="sm" variant="outline" className="flex-1 text-xs">Counter Back</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Recent Orders</CardTitle>
            <Link href="/buyer/orders" className="text-xs text-[var(--cgx-sapphire)] hover:underline flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {RECENT_ORDERS.map((order) => (
                <div key={order.id} className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{order.gem}</p>
                    <p className="text-xs text-[var(--text-muted)]">{order.id} · {order.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[var(--text-primary)] cgx-numeric">${order.amount.toLocaleString()}</p>
                    <Badge variant={order.status === "delivered" ? "emerald" : "default"} className="text-[10px] mt-0.5 capitalize">
                      {order.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Watchlist */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Watchlist</CardTitle>
            <Link href="/buyer/watchlist" className="text-xs text-[var(--cgx-sapphire)] hover:underline flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {WATCHLIST.map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3 hover:border-[var(--cgx-sapphire)]/20 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--cgx-sapphire)]/10 text-sm">💎</div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{item.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold cgx-numeric text-[var(--text-primary)]">${item.price.toLocaleString()}</p>
                    <p className={`text-xs font-medium ${item.up ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>
                      {item.change}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
