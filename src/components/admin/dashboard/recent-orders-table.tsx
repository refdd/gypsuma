"use client";

import Link from "next/link";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { ORDER_STATUS_META } from "@/components/admin/theme";
import { useOrders } from "@/hooks/use-products";
import { formatPrice } from "@/lib/utils";

export function RecentOrdersTable() {
  const orders = useOrders().orders.slice(0, 5);

  return (
    <div className="rounded-[20px] border border-line bg-paper p-5 sm:p-6.5">
      <div className="mb-4.5 flex items-center justify-between">
        <div className="font-display text-xl font-semibold">Latest orders</div>
        <Link
          href="/admin/orders"
          className="text-[13.5px] font-medium text-clay"
        >
          View all →
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-line-warm px-4 py-8.5 text-center text-sm text-taupe">
          No orders yet. Orders placed in the storefront checkout will appear
          here.
        </div>
      ) : (
        <div className="-mx-1 overflow-x-auto">
          <Table size="small" sx={{ minWidth: 420 }}>
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => {
                const status = ORDER_STATUS_META[order.status];
                return (
                  <TableRow key={order.no}>
                    <TableCell sx={{ fontWeight: 600 }}>{order.no}</TableCell>
                    <TableCell>
                      <div>{order.customer.name || "—"}</div>
                      <div className="text-[12.5px] text-taupe">
                        {order.items
                          .map((item) => `${item.name} ×${item.qty}`)
                          .join(", ")}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={status.label}
                        size="small"
                        sx={{ bgcolor: status.bg, color: status.fg }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {formatPrice(order.total, "en")}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
