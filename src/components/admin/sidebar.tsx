"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useOrders } from "@/hooks/use-products";
import { apiSend } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type IconName =
  | "dashboard"
  | "products"
  | "add"
  | "categories"
  | "slides"
  | "orders"
  | "blog"
  | "write"
  | "settings";

const NAV_ITEMS: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/products", label: "Products", icon: "products" },
  { href: "/admin/products/new", label: "Add product", icon: "add" },
  { href: "/admin/categories", label: "Categories", icon: "categories" },
  { href: "/admin/hero-slides", label: "Hero slides", icon: "slides" },
  { href: "/admin/orders", label: "Orders", icon: "orders" },
  { href: "/admin/blog", label: "Blog posts", icon: "blog" },
  { href: "/admin/blog/new", label: "Add blog post", icon: "write" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];

const ICON_PATHS: Record<IconName, React.ReactNode> = {
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  products: (
    <>
      <path d="M12 3 20.5 7.5v9L12 21l-8.5-4.5v-9L12 3Z" />
      <path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" />
    </>
  ),
  add: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  categories: (
    <>
      <path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0L3.5 12.2Z" />
      <circle cx="8" cy="8" r="1.4" />
    </>
  ),
  slides: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.6" />
      <path d="m21 15.5-5-5-9.5 9" />
    </>
  ),
  orders: (
    <>
      <path d="M5 8h14l-1 12.5H6L5 8Z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </>
  ),
  blog: (
    <>
      <path d="M6 3.5h8.5L19 8v12.5H6Z" />
      <path d="M14 3.5V8h5M9 12.5h7M9 16h7" />
    </>
  ),
  write: (
    <>
      <path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="m14.5 7.5 3 3" />
    </>
  ),
  settings: (
    <>
      <path d="M4 6.5h9M17 6.5h3M4 12h3M11 12h9M4 17.5h11M19 17.5h1" />
      <circle cx="15" cy="6.5" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="17" cy="17.5" r="2" />
    </>
  ),
};

/** Panel-toggle glyph shared by the desktop collapse button and the mobile
 *  open/close buttons. `open` flips the chevron direction. */
export function SidebarToggleIcon({
  open,
  className,
}: {
  open: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
    >
      <rect x="3.5" y="4" width="17" height="16" rx="2.5" />
      <path d="M9.5 4v16" />
      {open ? <path d="m16 10-2 2 2 2" /> : <path d="m13.5 10 2 2-2 2" />}
    </svg>
  );
}

function NavIcon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4.75 w-4.75 shrink-0", className)}
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

/**
 * Admin navigation. Fixed rail from `lg` up (collapsible to an icon-only
 * rail); below that the same panel is rendered inside a drawer that
 * `AdminShell` slides in and out.
 */
export function Sidebar({
  onNavigate,
  collapsed = false,
  onToggleCollapse,
  onClose,
}: {
  onNavigate?: () => void;
  /** Icon-only rail (desktop). */
  collapsed?: boolean;
  /** Shows the collapse/expand toggle (desktop). */
  onToggleCollapse?: () => void;
  /** Shows a close button (mobile drawer). */
  onClose?: () => void;
}) {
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
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col overflow-y-auto overflow-x-hidden bg-ink py-7 text-gold-soft transition-[width,padding] duration-300 ease-out lg:sticky lg:top-0 lg:h-screen",
        // Slightly narrower rail on phones to leave room for content.
        collapsed ? "w-16 px-2 sm:w-19 sm:px-3" : "w-62 px-4.5",
      )}
    >
      <div
        className={cn(
          "flex items-start gap-2 pb-6.5",
          collapsed ? "justify-center px-0" : "justify-between px-3",
        )}
      >
        {!collapsed && (
          <div className="min-w-0">
            <Image
              src="/images/logo-without-background-light.png"
              alt="Gypsuma"
              width={866}
              height={288}
              loading="eager"
              className="h-8 w-auto"
            />
            <div className="mt-2 whitespace-nowrap text-[10.5px] uppercase tracking-[0.28em] text-stone">
              Admin Panel
            </div>
          </div>
        )}

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-stone transition-colors hover:bg-[#37416A] hover:text-cream"
          >
            <SidebarToggleIcon open={!collapsed} />
          </button>
        )}

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            title="Close menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-stone transition-colors hover:bg-[#37416A] hover:text-cream"
          >
            <SidebarToggleIcon open />
          </button>
        )}
      </div>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon }) => {
          // Order detail pages keep "Orders" highlighted.
          const active =
            pathname === href ||
            (href === "/admin/orders" && pathname.startsWith(`${href}/`));
          const badge = href === "/admin/orders" && newOrders > 0;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              title={collapsed ? label : undefined}
              aria-label={collapsed ? label : undefined}
              className={cn(
                "relative flex items-center rounded-xl py-3 text-[14.5px] font-medium transition-colors hover:bg-[#37416A]",
                collapsed ? "justify-center px-0" : "gap-3 px-3.5",
                active ? "bg-[#37416A] text-cream" : "text-gold-soft",
              )}
            >
              <NavIcon
                name={icon}
                className={active ? "text-clay" : "text-stone"}
              />
              {!collapsed && (
                <span className="flex-1 whitespace-nowrap">{label}</span>
              )}
              {badge &&
                (collapsed ? (
                  <span className="absolute right-2.5 top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[10px] font-semibold text-white">
                    {newOrders}
                  </span>
                ) : (
                  <span className="rounded-full bg-clay px-2 py-0.5 text-[11px] font-semibold text-white">
                    {newOrders}
                  </span>
                ))}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-2.5 pt-8">
        <Link
          href="/"
          onClick={onNavigate}
          title={collapsed ? "View storefront" : undefined}
          aria-label={collapsed ? "View storefront" : undefined}
          className="block whitespace-nowrap rounded-xl border border-ink-soft p-3 text-center text-[13.5px] transition-colors hover:border-clay hover:text-[#E5C98E]"
        >
          {collapsed ? "↗" : "↗ View storefront"}
        </Link>
        <div
          className={cn(
            "flex items-center rounded-xl bg-ink-mute py-2.5",
            collapsed ? "flex-col gap-2 px-0" : "gap-2.5 px-3",
          )}
        >
          <div
            title={collapsed ? "Gypsuma Team · Owner" : undefined}
            className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full bg-clay text-sm font-semibold text-white"
          >
            K
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13.5px] font-medium text-cream">
                Gypsuma Team
              </div>
              <div className="text-[11.5px] text-stone">Owner</div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? "Log out" : undefined}
            aria-label="Log out"
            className="shrink-0 rounded-lg px-2 py-1 text-[11.5px] text-stone transition-colors hover:bg-[#37416A] hover:text-cream"
          >
            {collapsed ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5"
                aria-hidden="true"
              >
                <path d="M14 4h4.5a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-1.5 1.5H14" />
                <path d="M10 8l-4 4 4 4M6 12h10" />
              </svg>
            ) : (
              "Log out"
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
