import { EditBlogContent } from "@/components/admin/blog/edit-blog-content";

export default async function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditBlogContent postId={id} />;
}
