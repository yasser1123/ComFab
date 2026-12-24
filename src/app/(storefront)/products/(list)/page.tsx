import { Suspense } from "react";
import type { Metadata } from "next";
import { productService } from "@/lib/services/product.service";
import { parseProductListQuery } from "@/lib/validators";
import { categoryService } from "@/lib/services/category.service";
import { ProductGrid } from "@/components/organisms/ProductGrid";
import { FilterSidebar } from "@/components/organisms/FilterSidebar";
import { Pagination } from "@/components/atoms/Pagination";
import { EmptyState } from "@/components/atoms/EmptyState";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { Heading } from "@/components/atoms/Heading";
import { Search } from "lucide-react";

export const metadata: Metadata = {
  title: "جميع المنتجات — ملابس طبية ضاغطة | ComFab",
  description:
    "تصفح مجموعتنا الكاملة من الملابس الطبية الضاغطة: ملابس علاج الحروق، ملابس شفط الدهون، الجراحة التجميلية، جوارب دوالي الأوردة، ودعامات الرقبة.",
};

interface ProductGridDataProps {
  searchParams: Record<string, string>;
  basePath: string;
}

async function ProductGridData({ searchParams, basePath }: ProductGridDataProps) {
  const query = parseProductListQuery(searchParams);

  const result = await productService.list({
    ...query,
    limit: 12,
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

  // Build extra params for pagination (exclude page itself)
  const { page: _p, ...paginationExtra } = searchParams;
  const filteredExtra = Object.fromEntries(
    Object.entries(paginationExtra).filter(([, v]) => v !== undefined && v !== "")
  );

  return (
    <>
      {/* Result count */}
      <p className="text-xs text-[var(--outline)] font-medium mb-6 uppercase tracking-widest">
        {result.pagination.total > 0
          ? `عرض ${Math.min((result.pagination.page - 1) * result.pagination.limit + 1, result.pagination.total)}–${Math.min(result.pagination.page * result.pagination.limit, result.pagination.total)} من ${result.pagination.total} منتج`
          : "لا توجد منتجات"}
      </p>
      <ProductGrid products={products} />
      <Pagination
        page={result.pagination.page}
        pages={result.pagination.pages}
        total={result.pagination.total}
        basePath={basePath}
        extraParams={filteredExtra}
      />
    </>
  );
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const params = await searchParams;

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

  // Real size labels from the catalogue. These used to be a hardcoded
  // S-3XL list attached to a selector that did nothing.
  let sizes: { id: string; label: string }[] = [];
  try {
    const labels = await productService.listSizeLabels();
    sizes = labels.map((label) => ({ id: label, label }));
  } catch {
    sizes = [];
  }

  const filterCategories = dbCategories.map((cat) => ({
    id: cat.id,
    label: cat.nameAr || cat.name,
    slug: cat.slug,
  }));


  const activeFilters = [
    params.search,
    params.category,
    params.sortBy !== "newest" ? params.sortBy : null,
  ].filter(Boolean);

  return (
    <div className="flex-1" dir="rtl">
      {/* Header */}
      <header className="pt-24 pb-12 px-4 md:px-8 max-w-[1600px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <SectionLabel className="mb-2">التسوق</SectionLabel>
            <Heading level={1} className="text-5xl font-extrabold tracking-tighter">
              المنتجات{" "}
              <span className="text-[var(--primary)] font-light italic">الطبية.</span>
            </Heading>
          </div>
          {activeFilters.length > 0 && (
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--secondary)]">
              <Search className="h-4 w-4" />
              <span className="font-bold">{activeFilters.length} فلتر نشط</span>
              {params.search && (
                <span className="text-[var(--outline)]">— &quot;{params.search}&quot;</span>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="px-4 md:px-8 pb-20 max-w-[1600px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-10">
          <FilterSidebar
            categories={filterCategories}
            sizes={sizes}
            className="hidden lg:block"
          />

          <div className="flex-grow min-w-0">
            <Suspense
              fallback={<ProductGrid loading products={[]} skeletonCount={8} />}
            >
              <ProductGridData searchParams={params} basePath="/products" />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
