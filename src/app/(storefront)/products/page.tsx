import { Suspense } from "react";
import type { Metadata } from "next";
import { productService } from "@/lib/services/product.service";
import { categoryService } from "@/lib/services/category.service";
import { ProductGrid } from "@/components/organisms/ProductGrid";
import { FilterSidebar } from "@/components/organisms/FilterSidebar";
import { EmptyState } from "@/components/atoms/EmptyState";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { Heading } from "@/components/atoms/Heading";

import { Search } from "lucide-react";

export const metadata: Metadata = {
  title: "جميع المنتجات — ملابس طبية ضاغطة | ComFab",
  description:
    "تصفح مجموعتنا الكاملة من الملابس الطبية الضاغطة: ملابس علاج الحروق، ملابس شفط الدهون، الجراحة التجميلية، جوارب دوالي الأوردة، ودعامات الرقبة.",
};

async function ProductGridData({ searchParams }: { searchParams: Record<string, string> }) {
  const result = await productService.list({
    page: Number(searchParams.page ?? 1),
    limit: 12,
    category: searchParams.category,
    search: searchParams.search,
    sortBy: (searchParams.sortBy as "newest" | "price_asc" | "price_desc") ?? "newest",
    status: "active",
  });

  if (result.data.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title="لا توجد منتجات"
        description="لم نعثر على منتجات تطابق معايير البحث الحالية."
      />
    );
  }

  // Map backend object to ProductCardProps expected by ProductGrid
  const products = result.data.map((product) => ({
    id: product.id,
    name: product.name,
    nameAr: product.nameAr,
    slug: product.slug,
    basePrice: product.basePrice,
    images: product.images as string[],
    shortDescriptionAr: product.shortDescriptionAr,
    isActive: product.isActive,
  }));

  return <ProductGrid products={products} />;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const params = await searchParams;

  // Fetch categories from DB for the filter sidebar
  let dbCategories: { id: string; name: string; nameAr: string; slug: string }[] = [];
  try {
    const cats = await categoryService.listRoots("active");
    dbCategories = cats.map((c) => ({
      id: c.id,
      name: c.name,
      nameAr: c.nameAr,
      slug: c.slug,
    }));
  } catch {
    dbCategories = [];
  }

  const filterCategories = dbCategories.map((cat) => ({
    id: cat.id,
    label: cat.nameAr || cat.name,
    slug: cat.slug,
  }));

  const sizes = [
    { id: "s", label: "S" },
    { id: "m", label: "M" },
    { id: "l", label: "L" },
    { id: "xl", label: "XL" },
    { id: "xxl", label: "XXL" },
    { id: "3xl", label: "3XL" },
  ];

  // Active filter count for display
  const activeFilters = [params.search, params.category, params.sortBy !== "newest" ? params.sortBy : null].filter(Boolean);

  return (
    <div className="flex-1">
      {/* Header — Stitch pattern: label + headline left, count + sort right */}
      <header className="pt-28 pb-12 px-4 md:px-8 max-w-[1600px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <SectionLabel className="mb-2">التسوق</SectionLabel>
            <Heading level={1} className="text-5xl font-extrabold tracking-tighter">
              المنتجات <span className="text-[var(--primary)] font-light italic">الطبية.</span>
            </Heading>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-[var(--on-surface-variant)]">
            {activeFilters.length > 0 && (
              <span className="text-[var(--secondary)] font-bold">
                🔍 {activeFilters.length} فلتر نشط
                {params.search && <span className="ms-2 text-[var(--outline)]">— &quot;{params.search}&quot;</span>}
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="px-4 md:px-8 pb-20 max-w-[1600px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-12">
          <FilterSidebar
            categories={filterCategories}
            sizes={sizes}
            className="hidden lg:block lg:w-72"
          />

          <div className="flex-grow">
            <Suspense fallback={<ProductGrid loading products={[]} skeletonCount={8} />}>
              <ProductGridData searchParams={params} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
