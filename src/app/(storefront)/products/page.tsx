import { Suspense } from "react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { ProductCard, ProductCardSkeleton } from "@/components/storefront/ProductCard";
import { productService } from "@/lib/services/product.service";
import { SlidersHorizontal } from "lucide-react";

export const metadata: Metadata = {
  title: "جميع المنتجات — ملابس طبية ضاغطة | ComFab",
  description:
    "تصفح مجموعتنا الكاملة من الملابس الطبية الضاغطة: ملابس علاج الحروق، ملابس شفط الدهون، الجراحة التجميلية، جوارب دوالي الأوردة، ودعامات الرقبة.",
};

async function ProductGrid({ searchParams }: { searchParams: Record<string, string> }) {
  const result = await productService.list({
    page: Number(searchParams.page ?? 1),
    limit: 12,
    category: searchParams.category,
    search: searchParams.search,
    sortBy: (searchParams.sortBy as any) ?? "newest",
    status: "active",
  });

  if (result.data.length === 0) {
    return (
      <div className="col-span-full py-24 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <p className="text-slate-500 font-medium">لا توجد منتجات في هذا القسم حالياً</p>
      </div>
    );
  }

  return (
    <>
      {result.data.map((product) => (
        <ProductCard
          key={product.id}
          id={product.id}
          name={product.name}
          nameAr={product.nameAr}
          slug={product.slug}
          basePrice={product.basePrice}
          images={product.images as string[]}
          shortDescriptionAr={product.shortDescriptionAr}
          isActive={product.isActive}
        />
      ))}
    </>
  );
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen">
      {/* Header */}
      <div className="gradient-section border-b border-[#32b0b0]/10 py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2">
            جميع المنتجات
          </h1>
          <p className="text-slate-500">تصفح مجموعتنا الكاملة من الملابس الطبية الضاغطة</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* Filters bar */}
        <div className="flex items-center gap-3 mb-8 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <SlidersHorizontal className="h-4 w-4 text-[#32b0b0]" />
          <span className="text-sm font-medium text-slate-600">تصفية:</span>
          <div className="flex flex-wrap gap-2">
            {["الكل", "حروق", "تجميل", "شفط دهون", "دوالي", "رقبة"].map((filter, i) => (
              <button
                key={i}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  i === 0
                    ? "gradient-primary text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-[#32b0b0]/10 hover:text-[#1e9090]"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          <Suspense
            fallback={Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          >
            <ProductGrid searchParams={params} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
