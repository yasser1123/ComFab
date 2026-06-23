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
      {/* Header */}
      <div className="bg-[var(--surface-container-low)] border-b border-[var(--outline-variant)]/10 pt-16 pb-20 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[var(--primary)]/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-10 left-10 w-64 h-64 bg-[var(--secondary)]/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <SectionLabel className="mb-4">التسوق</SectionLabel>
          <Heading level={1} className="mb-4">
            المنتجات <span className="text-[var(--primary)] font-light italic">الطبية.</span>
          </Heading>
          <p className="text-[var(--on-surface-variant)] text-lg max-w-2xl">
            تصفح مجموعتنا الكاملة من الملابس الطبية الضاغطة المصممة لراحتك وسرعة تعافيك.
          </p>
          {activeFilters.length > 0 && (
            <p className="text-sm text-[var(--secondary)] mt-3 font-medium">
              🔍 {activeFilters.length} فلتر نشط
              {params.search && <span className="ms-2 text-[var(--outline)]">— &quot;{params.search}&quot;</span>}
            </p>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 py-16">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
          <FilterSidebar
            categories={filterCategories}
            sizes={sizes}
            className="hidden lg:block lg:w-64"
          />

          <div className="flex-1">
            <Suspense fallback={<ProductGrid loading products={[]} skeletonCount={8} />}>
              <ProductGridData searchParams={params} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
