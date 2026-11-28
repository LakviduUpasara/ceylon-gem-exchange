export interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

export const publicNavItems: NavItem[] = [
  { label: "Marketplace", href: "/marketplace" },
  { label: "Live Auctions", href: "/auctions" },
  { label: "Market Overview", href: "/market-overview" },
  { label: "Dealers", href: "/dealers" },
  { label: "Heritage", href: "/heritage" },
];

export const buyerNavItems: NavItem[] = [
  { label: "Dashboard", href: "/buyer/dashboard" },
  { label: "Bids", href: "/buyer/bids" },
  { label: "Offers", href: "/buyer/offers" },
  { label: "Trading", href: "/buyer/trading" },
  { label: "Cart", href: "/buyer/cart" },
  { label: "Orders", href: "/buyer/orders" },
  { label: "Watchlist", href: "/buyer/watchlist" },
  { label: "Messages", href: "/buyer/messages" },
  { label: "Disputes", href: "/buyer/disputes" },
  { label: "Settings", href: "/buyer/settings" },
];

export function getSellerNavItems(businessId: string): NavItem[] {
  const base = `/seller/${businessId}`;
  return [
    { label: "Dashboard", href: `${base}/dashboard` },
    { label: "Inventory", href: `${base}/inventory` },
    { label: "Listings", href: `${base}/listings` },
    { label: "Gem Passports", href: `${base}/gem-passports` },
    { label: "Auctions", href: `${base}/auctions` },
    { label: "Live Stream", href: `${base}/live-stream` },
    { label: "Trading", href: `${base}/trading` },
    { label: "Approvals", href: `${base}/approvals` },
    { label: "Orders", href: `${base}/orders` },
    { label: "Shipments", href: `${base}/shipments` },
    { label: "Team", href: `${base}/team` },
    { label: "Analytics", href: `${base}/analytics` },
    { label: "Settings", href: `${base}/settings` },
  ];
}

export const adminNavItems: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard" },
  { label: "Users", href: "/admin/users" },
  { label: "Sellers", href: "/admin/sellers" },
  { label: "Verifications", href: "/admin/verifications" },
  { label: "Gemstones", href: "/admin/gemstones" },
  { label: "Auctions", href: "/admin/auctions" },
  { label: "Trading", href: "/admin/trading" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Disputes", href: "/admin/disputes" },
  { label: "Audit Logs", href: "/admin/audit-logs" },
  { label: "Settings", href: "/admin/settings" },
];
