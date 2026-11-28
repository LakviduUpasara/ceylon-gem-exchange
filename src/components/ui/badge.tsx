import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[var(--cgx-sapphire)] text-white",
        secondary: "bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]",
        gold: "bg-[var(--cgx-gold)]/15 text-[var(--cgx-gold)] border border-[var(--cgx-gold)]/30",
        emerald: "bg-[var(--cgx-emerald)]/10 text-[var(--cgx-emerald)] border border-[var(--cgx-emerald)]/30",
        danger: "bg-[var(--color-danger)]/10 text-[var(--color-danger)] border border-[var(--color-danger)]/20",
        outline: "border border-[var(--border-strong)] text-[var(--text-secondary)] bg-transparent",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
