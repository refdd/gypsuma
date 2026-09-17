"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Toast } from "@/components/store/toast";
import { cn } from "@/lib/utils";
import { Sidebar } from "./sidebar";

/**
 * Admin dashboard shell. The sidebar is a fixed rail from `lg` up; below that
 * it becomes a slide-in drawer opened from a sticky top bar.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);

  // Close the drawer whenever the route changes (React's "adjust state during
  // render" pattern, not an effect).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  // Don't let the page behind the drawer scroll.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  return (
    <div className="flex min-h-screen bg-admin-bg font-sans text-ink">
      {/* Desktop rail */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-70 lg:hidden",
          menuOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!menuOpen}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className={cn(
            "absolute inset-0 bg-ink/45 transition-opacity duration-300",
            menuOpen ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          className={cn(
            "absolute inset-y-0 start-0 shadow-[0_0_40px_rgba(23,29,56,0.35)] transition-transform duration-300 ease-out",
            menuOpen
              ? "translate-x-0"
              : "-translate-x-full rtl:translate-x-full",
          )}
        >
          <Sidebar onNavigate={() => setMenuOpen(false)} />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-50 flex items-center gap-3 border-b border-line bg-admin-bg/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-paper text-ink"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="h-[22px] w-[22px]"
              aria-hidden="true"
            >
              <line x1="3.5" y1="7" x2="20.5" y2="7" />
              <line x1="3.5" y1="12" x2="20.5" y2="12" />
              <line x1="3.5" y1="17" x2="20.5" y2="17" />
            </svg>
          </button>
          <Image
            src="/images/logo-without-background.png"
            alt="Gypsuma"
            width={866}
            height={288}
            loading="eager"
            className="h-7 w-auto"
          />
          <span className="text-[10.5px] uppercase tracking-[0.22em] text-stone">
            Admin
          </span>
        </header>

        <div className="min-w-0 flex-1 px-4 pb-12 pt-5 sm:px-6 lg:px-9.5 lg:pb-15 lg:pt-8.5">
          {children}
        </div>
      </div>
      <Toast />
    </div>
  );
}
