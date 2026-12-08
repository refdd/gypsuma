import { EditProductContent } from "@/components/admin/products/edit-product-content";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <EditProductContent productSlug={slug} />;
}
