"use client";

import Link from "next/link";
import Button from "@mui/material/Button";
import { useMounted } from "@/hooks/use-mounted";
import {
  useAdminProducts,
  useAllPosts,
  useOrders,
  useWhatsappClickStats,
} from "@/hooks/use-products";
import { formatPrice, todayLabel } from "@/lib/utils";
import { CatalogBreakdown } from "./catalog-breakdown";
import { RecentOrdersTable } from "./recent-orders-table";
import { StatCard } from "./stat-card";

export function DashboardContent() {
  const { orders } = useOrders();
  const products = useAdminProducts();
  const posts = useAllPosts();
  const whatsapp = useWhatsappClickStats();
  const customProducts = products.filter((p) => !p.builtin);
  const customPosts = posts.filter((p) => !p.builtin);

  // Rendered after mount so the server HTML never contains a server-side date.
  const mounted = useMounted();
  const todayStr = mounted
    ? todayLabel({
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const newOrdersCount = orders.filter((o) => o.status === "new").length;
  const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  return (
    <main>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] font-semibold sm:text-[34px]">
            Good morning
          </h1>
          <div className="mt-1.5 min-h-[22px] text-[14.5px] text-stone">
            {todayStr}
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            component={Link}
            href="/admin/products/new"
            variant="contained"
            disableElevation
            sx={{ px: 3, py: 1.4 }}
          >
            + New product
          </Button>
          <Button
            component={Link}
            href="/admin/blog/new"
            variant="outlined"
            sx={{ px: 3, py: 1.4, borderColor: "#D4CAB5", color: "#242E52" }}
          >
            + New post
          </Button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Orders"
          value={String(orders.length)}
          sub={`${newOrdersCount} awaiting action`}
          highlight={newOrdersCount > 0}
        />
        <StatCard
          label="WhatsApp potential orders"
          value={whatsapp ? String(whatsapp.total) : "—"}
          sub={
            whatsapp
              ? `Clicks from ${whatsapp.shoppers} shopper${whatsapp.shoppers === 1 ? "" : "s"} · ${whatsapp.bySource.product} product, ${whatsapp.bySource.cart} cart`
              : "Clicks on Order on WhatsApp"
          }
        />
        <StatCard
          label="Revenue"
          value={formatPrice(revenue, "en")}
          sub="All time (prototype data)"
        />
        <StatCard
          label="Products live"
          value={String(products.length)}
          sub={`${customProducts.length} added by you`}
        />
        <StatCard
          label="Blog posts"
          value={String(posts.length)}
          sub={`${customPosts.length} added by you`}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <RecentOrdersTable />
        <CatalogBreakdown />
      </div>
    </main>
  );
}
