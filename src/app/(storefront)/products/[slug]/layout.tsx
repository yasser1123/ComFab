import { notFound } from "next/navigation";
import { productService } from "@/lib/services/product.service";

/**
 * Decides whether the product exists before anything is sent.
 *
 * A loading.tsx starts the response, with status 200, before the page below it
 * has run. So a missing product answered 200 and search engines kept it. This
 * layout sits above the loading.tsx in this folder and answers first. It only
 * works while no folder above has a loading.tsx of its own, which is why those
 * of the home page and the product list are in "(home)" and "(list)".
 *
 * It must not catch errors: a database that is down is not a missing product.
 */
export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!(await productService.isListed(slug))) notFound();
  return children;
}
