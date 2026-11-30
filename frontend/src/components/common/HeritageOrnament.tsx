import { cn } from "@/utils/cn";

/**
 * Subtle Sri Lankan lotus & Kandyan filigree ornamental divider.
 * Keeps luxury editorial elegance without visual clutter.
 */
export function HeritageOrnament({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-4", className)} aria-hidden="true">
      <span className="h-px w-16 sm:w-24 bg-gradient-to-r from-transparent to-[#D4AF37]/60" />
      <svg
        width="28"
        height="18"
        viewBox="0 0 28 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#D4AF37]"
      >
        <path
          d="M14 1.5C15.8 5.2 17.8 7.5 21.5 9C17.8 10.5 15.8 12.8 14 16.5C12.2 12.8 10.2 10.5 6.5 9C10.2 7.5 12.2 5.2 14 1.5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <circle cx="14" cy="9" r="1.8" fill="currentColor" />
        <circle cx="2.5" cy="9" r="1.1" fill="currentColor" fillOpacity="0.65" />
        <circle cx="25.5" cy="9" r="1.1" fill="currentColor" fillOpacity="0.65" />
      </svg>
      <span className="h-px w-16 sm:w-24 bg-gradient-to-l from-transparent to-[#D4AF37]/60" />
    </div>
  );
}
