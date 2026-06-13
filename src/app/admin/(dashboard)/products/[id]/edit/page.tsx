import { EditProductContent } from "@/components/admin/products/edit-product-content";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditProductContent productId={id} />;
}
