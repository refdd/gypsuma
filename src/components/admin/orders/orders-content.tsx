"use client";

import { useOrders } from "@/hooks/use-products";
import { OrderCard } from "./order-card";

export function OrdersContent() {
  const { orders, isLoading } = useOrders();

  return (
    <main>
      <h1 className="font-display text-[26px] font-semibold sm:text-[34px]">
        Orders
      </h1>

      {orders.length === 0 && !isLoading ? (
        <div className="mt-6 rounded-[20px] border border-dashed border-line-warm bg-[#FAF7F0] px-5 py-15 text-center text-[14.5px] text-taupe">
          No orders yet. Place a test order from the storefront checkout and it
          will land here.
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-3.5">
          {orders.map((order) => (
            <OrderCard key={order.no} order={order} />
          ))}
        </div>
      )}
    </main>
  );
}
