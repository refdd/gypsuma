"use client";

import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Link from "next/link";
import useSWR from "swr";
import { ORDER_STATUS_META } from "@/components/admin/theme";
import { fetcher } from "@/lib/api-client";
import type { Order } from "@/lib/types";
import { formatEgyptPhoneDisplay } from "@/lib/phone";
import { formatPrice } from "@/lib/utils";
import { OrderActions } from "./order-actions";

export function OrderDetailsContent({ orderNo }: { orderNo: string }) {
  const { data: order, error, isLoading } = useSWR<Order>(
    `/api/orders/${orderNo}`,
    fetcher,
  );

  const backLink = (
    <Link
      href="/admin/orders"
      className="text-[13.5px] font-medium text-taupe hover:text-ink"
    >
      ← All orders
    </Link>
  );

  if (isLoading) {
    return (
      <main>
        {backLink}
        <div className="mt-10 flex justify-center">
          <CircularProgress size={28} />
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main>
        {backLink}
        <div className="mt-6 rounded-[20px] border border-dashed border-line-warm bg-[#FAF7F0] px-5 py-15 text-center text-[14.5px] text-taupe">
          Order {orderNo} was not found.
        </div>
      </main>
    );
  }

  const status = ORDER_STATUS_META[order.status];
  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
  const dateStr = new Date(order.date).toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const { customer, location } = order;

  return (
    <main>
      {backLink}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[26px] font-semibold sm:text-[34px]">
          {order.no}
        </h1>
        <Chip
          label={status.label}
          size="small"
          sx={{ bgcolor: status.bg, color: status.fg }}
        />
        <Chip
          label={order.payment === "card" ? "Card" : "Cash on delivery"}
          size="small"
          variant="outlined"
          sx={{ borderColor: "#E6DFD0", color: "#99A2B8", fontWeight: 500 }}
        />
      </div>
      <div className="mt-1 text-[13.5px] text-taupe">{dateStr}</div>

      <div className="mt-5 rounded-[20px] border border-line bg-paper px-4 py-4 sm:px-6.5">
        <OrderActions order={order} />
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.6fr_1fr]">
        {/* Items */}
        <section className="rounded-[20px] border border-line bg-paper px-4 py-4.5 sm:px-6.5 sm:py-5.5">
          <h2 className="text-[15px] font-semibold">
            Items{" "}
            <span className="font-normal text-taupe">
              ({itemCount} {itemCount === 1 ? "piece" : "pieces"})
            </span>
          </h2>

          <ul className="mt-3 divide-y divide-sand">
            {order.items.map((item, i) => (
              <li key={i} className="flex gap-4 py-4">
                {item.productImg ? (
                  <img
                    src={item.productImg}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-[14px] bg-linen object-cover sm:h-24 sm:w-24"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[14px] bg-linen text-center text-[11px] text-taupe sm:h-24 sm:w-24">
                    No photo
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="text-[14.5px] font-medium leading-snug">
                    {item.name}
                  </div>
                  {item.variant && (
                    <div className="mt-1 inline-block rounded-full bg-sand px-2.5 py-0.5 text-[12.5px] font-medium text-ink">
                      Size: {item.variant}
                    </div>
                  )}
                  <div className="mt-1 text-[13px] text-coffee">
                    {formatPrice(item.price, "en")} × {item.qty}
                  </div>
                  {item.note && (
                    <div className="mt-1.5 rounded-[10px] bg-[#FAF7F0] px-2.5 py-1.5 text-[13px] text-clay">
                      Note: &ldquo;{item.note}&rdquo;
                    </div>
                  )}
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] font-medium">
                    {item.productSlug ? (
                      <>
                        <a
                          href={`/product/${item.productSlug}`}
                          target="_blank"
                          rel="noopener"
                          className="text-ink underline-offset-4 hover:underline"
                        >
                          View on site ↗
                        </a>
                        <Link
                          href={`/admin/products/${item.productSlug}/edit`}
                          className="text-taupe underline-offset-4 hover:text-ink hover:underline"
                        >
                          Edit product
                        </Link>
                      </>
                    ) : (
                      <span className="text-stone">
                        Product no longer in catalog
                      </span>
                    )}
                  </div>
                </div>

                <div className="shrink-0 text-end text-[14.5px] font-semibold">
                  {formatPrice(item.price * item.qty, "en")}
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-2 space-y-1.5 border-t border-sand pt-4 text-[14px]">
            <SummaryRow label="Subtotal" value={formatPrice(order.subtotal, "en")} />
            {order.discount > 0 && (
              <SummaryRow
                label="Discount"
                value={`− ${formatPrice(order.discount, "en")}`}
              />
            )}
            <SummaryRow
              label="Delivery"
              value={
                order.delivery > 0 ? formatPrice(order.delivery, "en") : "Free"
              }
            />
            <div className="flex justify-between pt-1.5 text-[17px] font-semibold">
              <dt>Total</dt>
              <dd>{formatPrice(order.total, "en")}</dd>
            </div>
          </dl>
        </section>

        {/* Customer & delivery */}
        <section className="flex flex-col gap-3.5">
          <div className="rounded-[20px] border border-line bg-paper px-4 py-4.5 sm:px-6.5 sm:py-5.5">
            <h2 className="text-[15px] font-semibold">Customer</h2>
            <div className="mt-3 space-y-1 text-[14px] leading-[1.6] text-coffee">
              <div className="font-semibold text-ink">{customer.name}</div>
              <a
                href={`tel:${customer.phone}`}
                dir="ltr"
                className="block text-start hover:text-ink hover:underline"
              >
                {formatEgyptPhoneDisplay(customer.phone)}
              </a>
              {customer.email && (
                <a
                  href={`mailto:${customer.email}`}
                  className="block break-all hover:text-ink hover:underline"
                >
                  {customer.email}
                </a>
              )}
            </div>
          </div>

          <div className="rounded-[20px] border border-line bg-paper px-4 py-4.5 sm:px-6.5 sm:py-5.5">
            <h2 className="text-[15px] font-semibold">Delivery address</h2>
            <div className="mt-3 space-y-1 text-[14px] leading-[1.6] text-coffee">
              {customer.city && (
                <div className="font-medium text-ink">{customer.city}</div>
              )}
              <div className="whitespace-pre-line">{customer.address}</div>
              {customer.notes && (
                <div className="mt-2 rounded-[10px] bg-[#FAF7F0] px-2.5 py-1.5 text-[13px] text-stone">
                  {customer.notes}
                </div>
              )}
            </div>

            {location && (
              <div className="mt-4">
                <iframe
                  title="Delivery location"
                  src={`https://maps.google.com/maps?q=${location.lat},${location.lng}&z=15&output=embed`}
                  loading="lazy"
                  className="h-52 w-full rounded-[14px] border border-line"
                />
                <a
                  href={`https://www.google.com/maps?q=${location.lat},${location.lng}`}
                  target="_blank"
                  rel="noopener"
                  className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-[12.5px] font-medium text-ink transition-colors hover:bg-ink hover:text-cream"
                >
                  📍
                  <span className="truncate">
                    {location.label ||
                      `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`}
                  </span>
                </a>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-coffee">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
