"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDictionary } from "@/hooks/use-dictionary";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useLangStore } from "@/stores/lang-store";

const NAV_ITEMS = [
  { href: "/", key: "navHome" },
  { href: "/shop", key: "navShop" },
  { href: "/blog", key: "navBlog" },
  { href: "/about", key: "navAbout" },
  { href: "/contact", key: "navContact" },
] as const;

export function Header() {
  const { t } = useDictionary();
  const toggleLang = useLangStore((state) => state.toggleLang);
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.qty, 0),
  );
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* <div className="bg-ink px-4.5 py-[9px] text-center text-[13px] tracking-[0.06em] text-[#EFE3D2]">
        {t.offerBar}
      </div> */}

      <header className="sticky top-0 z-60 border-b border-line bg-cream/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-6.5 px-6 py-3.5">
          <Link href="/" className="flex flex-col items-start leading-none">
            <Image
              src="/images/logo-wordmark.png"
              alt="Gypsuma"
              width={804}
              height={210}
              priority
              className="h-8 w-auto mix-blend-multiply"
            />
            <span className="mt-1.5 text-[10px] uppercase tracking-[0.3em] text-taupe">
              {t.tagline}
            </span>
          </Link>

          <nav className="ms-auto flex flex-wrap gap-1">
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

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleLang}
              className="cursor-pointer rounded-full border border-border-soft px-4 py-2 text-[13px] text-ink transition-colors hover:bg-[#EFE6D8]"
            >
              {t.langLabel}
            </button>
            <Link
              href="/cart"
              className="relative flex items-center gap-2 rounded-full bg-ink px-4.5 py-2.5 text-sm text-cream transition-colors hover:bg-ink-soft"
            >
              <span>{t.cart}</span>
              <span className="inline-flex h-[21px] min-w-[21px] items-center justify-center rounded-full bg-clay px-[5px] text-xs font-semibold text-white">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
