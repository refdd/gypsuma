import { EditBlogContent } from "@/components/admin/blog/edit-blog-content";

export default async function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <EditBlogContent postSlug={slug} />;
}
