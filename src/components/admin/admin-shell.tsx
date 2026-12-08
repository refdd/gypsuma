"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Toast } from "@/components/store/toast";
import { cn } from "@/lib/utils";
import { Sidebar } from "./sidebar";

// Desktop rail collapsed state, persisted in localStorage. Read through
// useSyncExternalStore so the server render (expanded) hydrates cleanly.
const COLLAPSE_KEY = "admin-sidebar-collapsed";
const collapseListeners = new Set<() => void>();

function subscribeCollapse(listener: () => void) {
  collapseListeners.add(listener);
  return () => {
    collapseListeners.delete(listener);
  };
}

function getCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    return false;
  }
}

function setCollapsed(value: boolean) {
  try {
    localStorage.setItem(COLLAPSE_KEY, value ? "1" : "0");
  } catch {
    // Storage unavailable (private mode etc.) — state just won't persist.
  }
  collapseListeners.forEach((l) => l());
}

/**
 * Admin dashboard shell. The sidebar is a fixed rail from `lg` up; below that
 * it becomes a slide-in drawer opened from a sticky top bar.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  const collapsed = useSyncExternalStore(
    subscribeCollapse,
    getCollapsed,
    () => false,
  );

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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <div className="flex min-h-screen bg-admin-bg font-sans text-ink">
      {/* Desktop rail */}
      <div className="hidden lg:block">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
        />
      </div>

      {/* Mobile/tablet: always-visible icon rail; its toggle opens the full
          panel as an overlay drawer. */}
      <div className="sticky top-0 z-50 h-screen shrink-0 lg:hidden">
        <Sidebar collapsed onToggleCollapse={() => setMenuOpen(true)} />
      </div>

      {/* Mobile drawer (full panel) */}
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
          <Sidebar
            onNavigate={() => setMenuOpen(false)}
            onClose={() => setMenuOpen(false)}
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="min-w-0 flex-1 px-3.5 pb-12 pt-5 sm:px-6 lg:px-9.5 lg:pb-15 lg:pt-8.5">
          {children}
        </div>
      </div>
      <Toast />
    </div>
  );
}
