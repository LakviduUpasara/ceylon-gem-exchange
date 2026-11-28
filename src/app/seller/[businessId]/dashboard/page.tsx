export default async function SellerDashboardPage({
  params,
}: {
  params: Promise<{ businessId: string }>;
}) {
  const { businessId } = await params;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
        Seller Business Dashboard
      </h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Workspace <code className="font-mono">{businessId}</code> — Inventory, approved trades
        awaiting buyer checkout, live auctions, and team permissions will be managed here.
      </p>
    </div>
  );
}
