import { OrderDetailsContent } from "@/components/admin/orders/order-details-content";

export default async function AdminOrderDetailsPage({
  params,
}: {
  params: Promise<{ no: string }>;
}) {
  const { no } = await params;
  return <OrderDetailsContent orderNo={no} />;
}
