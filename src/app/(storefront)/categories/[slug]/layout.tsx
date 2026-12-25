import { notFound } from "next/navigation";
import { categoryService } from "@/lib/services/category.service";

/**
 * Decides whether the category exists before anything is sent. For why this is
 * a layout, see the one in products/[slug].
 */
export default async function CategoryLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!(await categoryService.getBySlug(slug))) notFound();
  return children;
}
