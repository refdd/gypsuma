"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDictionary } from "@/hooks/use-dictionary";
import { useSettings } from "@/hooks/use-settings";
import { enabledLangs } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useLangStore } from "@/stores/lang-store";

const NAV_ITEMS = [
  { href: "/", key: "navHome" },
  { href: "/shop", key: "navShop" },
  { href: "/shop?line=frames", key: "navFrames" },
  { href: "/blog", key: "navBlog" },
  { href: "/about", key: "navAbout" },
  { href: "/contact", key: "navContact" },
] as const;

export function Header() {
  const { t } = useDictionary();
  const toggleLang = useLangStore((state) => state.toggleLang);
  const settings = useSettings();
  // The switch only makes sense when the admin has both languages enabled.
  const showLangToggle = enabledLangs(settings).length > 1;
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.qty, 0),
  );
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the mobile menu whenever the route changes (React-recommended
  // "adjust state during render" pattern, not an effect).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  // Query links (the Frames shortcut) never claim the active state — "Shop"
  // keeps it on /shop, so only one item is highlighted.
  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : !href.includes("?") && pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-60 border-b border-line bg-cream/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1240px] items-center gap-4 px-6 py-3.5 lg:gap-6.5">
        <Link href="/" className="flex items-center leading-none">
          <Image
            src="/images/logo-without-background.png"
            alt="Gypsuma"
            width={866}
            height={288}
            priority
            className="h-9 w-auto"
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden gap-1 lg:ms-auto lg:flex">
          {NAV_ITEMS.map(({ href, key }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "px-3.5 py-2.5 text-[14.5px] tracking-[0.02em] transition-colors",
                isActive(href)
                  ? "font-semibold text-ink"
                  : "font-normal text-mocha hover:text-ink",
              )}
            >
              {t[key]}
            </Link>
          ))}
        </nav>

        {/* Right-side controls — visible on every screen size */}
        <div className="ms-auto flex items-center gap-2.5 lg:ms-0">
          {showLangToggle && (
            <button
              onClick={toggleLang}
              className="cursor-pointer rounded-full border border-border-soft px-4 py-2 text-[13px] text-ink transition-colors hover:bg-[#F0E9DB]"
            >
              {t.langLabel}
            </button>
          )}

          <Link
            href="/cart"
            aria-label={t.cart}
            className="relative flex items-center gap-2 rounded-full bg-ink px-3.5 py-2.5 text-sm text-cream transition-colors hover:bg-ink-soft lg:px-4.5"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[18px] w-[18px] lg:hidden"
              aria-hidden="true"
            >
              <circle cx="9" cy="20" r="1.3" />
              <circle cx="17" cy="20" r="1.3" />
              <path d="M2.5 3h2.3l2 12h10.4l2-8.5H6" />
            </svg>
            <span className="hidden lg:inline">{t.cart}</span>
            <span className="inline-flex h-[21px] min-w-[21px] items-center justify-center rounded-full bg-clay px-[5px] text-xs font-semibold text-white">
              {cartCount}
            </span>
          </Link>

          {/* Hamburger — mobile only */}
          <button
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="flex h-[40px] w-[40px] cursor-pointer items-center justify-center rounded-full border border-border-soft text-ink transition-colors hover:bg-[#F0E9DB] lg:hidden"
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
              {menuOpen ? (
                <>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3.5" y1="7" x2="20.5" y2="7" />
                  <line x1="3.5" y1="12" x2="20.5" y2="12" />
                  <line x1="3.5" y1="17" x2="20.5" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          className="border-t border-line bg-cream/95 px-6 pb-3 pt-1 backdrop-blur-xl lg:hidden"
        >
          {NAV_ITEMS.map(({ href, key }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className={cn(
                "block border-b border-line/70 py-3 text-[15.5px] tracking-[0.02em] transition-colors last:border-b-0",
                isActive(href)
                  ? "font-semibold text-ink"
                  : "font-normal text-mocha hover:text-ink",
              )}
            >
              {t[key]}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
