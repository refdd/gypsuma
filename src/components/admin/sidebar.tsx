"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useOrders } from "@/hooks/use-products";
import { apiSend } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/products/new", label: "Add product" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/hero-slides", label: "Hero slides" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/blog", label: "Blog posts" },
  { href: "/admin/blog/new", label: "Add blog post" },
  { href: "/admin/settings", label: "Settings" },
];

/**
 * Admin navigation. Fixed rail from `lg` up; below that the same panel is
 * rendered inside a drawer that `AdminShell` slides in and out.
 */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { orders } = useOrders();
  const newOrders = orders.filter((o) => o.status === "new").length;

  const handleLogout = async () => {
    try {
      await apiSend("/api/auth/logout", "POST");
    } finally {
      onNavigate?.();
      router.push("/admin/login");
      router.refresh();
    }
  };

  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col overflow-y-auto bg-ink px-4.5 py-7 text-gold-soft lg:sticky lg:top-0 lg:h-screen">
      <div className="px-3 pb-6.5">
        <Image
          src="/images/logo-without-background-light.png"
          alt="Gypsuma"
          width={866}
          height={288}
          loading="eager"
          className="h-8 w-auto"
        />
        <div className="mt-2 text-[10.5px] uppercase tracking-[0.28em] text-stone">
          Admin Panel
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ href, label }) => {
          // Order detail pages keep "Orders" highlighted.
          const active =
            pathname === href ||
            (href === "/admin/orders" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-3 text-[14.5px] font-medium transition-colors hover:bg-[#37416A]",
                active ? "bg-[#37416A] text-cream" : "text-gold-soft",
              )}
            >
              <span
                className={cn(
                  "h-[7px] w-[7px] rounded-full",
                  active ? "bg-clay" : "bg-ink-soft",
                )}
              />
              <span className="flex-1">{label}</span>
              {href === "/admin/orders" && newOrders > 0 && (
                <span className="rounded-full bg-clay px-2 py-0.5 text-[11px] font-semibold text-white">
                  {newOrders}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-2.5 pt-8">
        <Link
          href="/"
          onClick={onNavigate}
          className="block rounded-xl border border-ink-soft p-3 text-center text-[13.5px] transition-colors hover:border-clay hover:text-[#E5C98E]"
        >
          ↗ View storefront
        </Link>
        <div className="flex items-center gap-2.5 rounded-xl bg-ink-mute px-3 py-2.5">
          <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-clay text-sm font-semibold text-white">
            K
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13.5px] font-medium text-cream">
              Gypsuma Team
            </div>
            <div className="text-[11.5px] text-stone">Owner</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="shrink-0 rounded-lg px-2 py-1 text-[11.5px] text-stone transition-colors hover:bg-[#37416A] hover:text-cream"
          >
            Log out
          </button>
        </div>
      </div>
    </aside>
  );
}
