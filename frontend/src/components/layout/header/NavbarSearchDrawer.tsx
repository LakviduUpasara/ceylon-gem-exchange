"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, X, ArrowRight } from "lucide-react";

interface NavbarSearchDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function NavbarSearchDrawer({ open, onClose }: NavbarSearchDrawerProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    onClose();
    if (trimmed) {
      router.push(`/marketplace?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/marketplace");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Soft Blurred Backdrop Dimmer Below Header */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-x-0 top-20 bottom-0 z-40 bg-[#020814]/65 backdrop-blur-sm"
          />

          {/* Ultra-Clean Minimal Luxury Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="absolute inset-x-0 top-full z-50 border-b border-[#D4AF37]/30 bg-[#05142B]/98 shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
          >
            <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6 lg:px-8">
              <form
                onSubmit={handleSubmit}
                className="group relative flex items-center rounded-2xl border border-white/15 bg-[#040F21] p-1.5 shadow-inner transition-colors focus-within:border-[#D4AF37]/70"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center text-[#E8CC6E]">
                  <Search className="h-5 w-5" />
                </div>

                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search gemstones, Sri Lankan origins, lab certificates, or Passport ID..."
                  className="h-11 flex-1 bg-transparent pr-3 text-sm text-white placeholder:text-[#7E96B8] focus:outline-none sm:text-base"
                />

                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search query"
                    className="mr-2 flex h-7 w-7 items-center justify-center rounded-full text-[#8FA6C7] hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}

                <span className="mr-3 hidden sm:inline-flex items-center rounded-md border border-white/10 bg-white/5 px-2 py-1 cgx-numeric text-[10px] font-medium text-[#8FA6C7]">
                  ESC
                </span>

                <button
                  type="submit"
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-5 text-xs font-bold uppercase tracking-wider text-[#071B38] shadow-md shadow-[#D4AF37]/20 hover:opacity-95 transition-opacity"
                >
                  Search
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
