"use client";

import Button from "@mui/material/Button";
import { mutate } from "swr";
import { ORDER_STATUS_META } from "@/components/admin/theme";
import { apiSend } from "@/lib/api-client";
import type { Order, OrderStatus } from "@/lib/types";
import { buildOrderReservedWhatsAppUrl } from "@/lib/whatsapp";
import { useToastStore } from "@/stores/toast-store";

/** WhatsApp shortcut plus the status switcher, shared by the list and detail views. */
export function OrderActions({ order }: { order: Order }) {
  const showToast = useToastStore((state) => state.showToast);

  const setStatus = async (status: OrderStatus) => {
    try {
      await apiSend(`/api/orders/${order.no}`, "PATCH", { status });
      await Promise.all([
        mutate("/api/orders"),
        mutate(`/api/orders/${order.no}`),
      ]);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Update failed");
    }
  };

  const whatsAppUrl = buildOrderReservedWhatsAppUrl(order);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {whatsAppUrl && (
        <Button
          component="a"
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          size="small"
          disableElevation
          sx={{
            px: 2,
            bgcolor: "#25D366",
            color: "#fff",
            "&:hover": { bgcolor: "#1DA851" },
          }}
        >
          WhatsApp — order reserved
        </Button>
      )}
      {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((key) => {
        const active = order.status === key;
        return (
          <Button
            key={key}
            size="small"
            variant={active ? "contained" : "outlined"}
            disableElevation
            onClick={() => setStatus(key)}
            sx={
              active
                ? { px: 2 }
                : { px: 2, borderColor: "#DDD4C2", color: "#4A5578" }
            }
          >
            {ORDER_STATUS_META[key].label}
          </Button>
        );
      })}
    </div>
  );
}
