"use client";

import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import Link from "next/link";
import { ORDER_STATUS_META } from "@/components/admin/theme";
import type { Order } from "@/lib/types";
import { formatEgyptPhoneDisplay } from "@/lib/phone";
import { formatPrice } from "@/lib/utils";
import { OrderActions } from "./order-actions";

export function OrderCard({ order }: { order: Order }) {
  const status = ORDER_STATUS_META[order.status];
  const detailsHref = `/admin/orders/${order.no}`;
  const dateStr = order.date
    ? new Date(order.date).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className="rounded-[20px] border border-line bg-paper px-4 py-4.5 sm:px-6.5 sm:py-5.5">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href={detailsHref}
          className="text-base font-semibold underline-offset-4 hover:underline"
        >
          {order.no}
        </Link>
        <div className="text-[13px] text-taupe">{dateStr}</div>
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
        <div className="ms-auto text-lg font-semibold">
          {formatPrice(order.total, "en")}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 border-t border-sand pt-4 md:grid-cols-[1.4fr_1fr]">
        <Table size="small">
          <TableBody>
            {order.items.map((item, i) => (
              <TableRow key={i} sx={{ "&:last-child td": { border: 0 } }}>
                <TableCell sx={{ px: 0 }}>
                  {item.name}
                  {item.variant && (
                    <span className="text-coffee"> · {item.variant}</span>
                  )}{" "}
                  <span className="text-taupe">× {item.qty}</span>
                  {item.note && (
                    <span className="text-clay">
                      {" "}
                      · &ldquo;{item.note}&rdquo;
                    </span>
                  )}
                </TableCell>
                <TableCell align="right" sx={{ px: 0, color: "#4A5578" }}>
                  {formatPrice(item.price * item.qty, "en")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="text-[13.5px] leading-[1.7] text-coffee">
          <div className="font-semibold text-ink">{order.customer.name}</div>
          <div dir="ltr" className="text-start">
            {formatEgyptPhoneDisplay(order.customer.phone)}
          </div>
          <div>
            {[order.customer.city, order.customer.address]
              .filter(Boolean)
              .join(" · ")}
          </div>
          {order.customer.notes && (
            <div className="text-stone">{order.customer.notes}</div>
          )}
          {order.location && (
            <a
              href={`https://www.google.com/maps?q=${order.location.lat},${order.location.lng}`}
              target="_blank"
              rel="noopener"
              title={order.location.label}
              className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-[12.5px] font-medium text-ink transition-colors hover:bg-ink hover:text-cream"
            >
              📍
              <span className="truncate">
                {order.location.label || "View on map"}
              </span>
            </a>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <OrderActions order={order} />
        <Button
          component={Link}
          href={detailsHref}
          size="small"
          sx={{ ms: "auto", px: 2 }}
        >
          View details →
        </Button>
      </div>
    </div>
  );
}
