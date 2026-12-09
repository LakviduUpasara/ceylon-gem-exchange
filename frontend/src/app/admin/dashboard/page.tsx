export const instant = false;

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
        Administration Dashboard
      </h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Seller verifications, gemstone moderation, auction oversight, disputes, and audit logs.
      </p>
    </div>
  );
}
