import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { productService } from "@/lib/services/product.service";
import { Button } from "@/components/ui/button";
import { ChevronRight, ShoppingCart, Heart, Ruler, AlertCircle } from "lucide-react";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product;
  try {
    product = await productService.getBySlug(slug);
  } catch {
    product = null;
  }

  if (!product) notFound();

  const standardSizes = product.sizes?.filter((s) => s.sizeType === "standard") ?? [];

  return (
    <main className="min-h-screen">
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-5">
        <nav className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="hover:text-[#1e9090] transition-colors">الرئيسية</Link>
          <ChevronRight className="h-4 w-4 rotate-180 rtl:rotate-0" />
          <Link href="/products" className="hover:text-[#1e9090] transition-colors">المنتجات</Link>
          <ChevronRight className="h-4 w-4 rotate-180 rtl:rotate-0" />
          <span className="text-slate-800 font-medium line-clamp-1">{product.nameAr || product.name}</span>
        </nav>
      </div>

      <div className="container mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Images */}
          <div className="sticky top-24">
            <div className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-100">
              {product.images && (product.images as string[]).length > 0 ? (
                <Image
                  src={(product.images as string[])[0]}
                  alt={product.nameAr || product.name}
                  width={600}
                  height={600}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl opacity-20">🏥</div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="py-4">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-tight">
                {product.nameAr || product.name}
              </h1>
              <button className="shrink-0 w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center hover:border-red-300 hover:text-red-400 transition-colors">
                <Heart className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-3xl font-extrabold gradient-text">
                {Number(product.basePrice).toLocaleString("ar-EG")}
              </span>
              <span className="text-slate-400">ج.م</span>
            </div>

            {product.shortDescriptionAr && (
              <p className="text-slate-600 leading-relaxed mb-6">{product.shortDescriptionAr}</p>
            )}

            {/* Standard Sizes */}
            {standardSizes.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <Ruler className="h-4 w-4 text-[#32b0b0]" />
                  <span className="font-semibold text-sm">اختر المقاس</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {standardSizes.map((size) => (
                    <button
                      key={size.id}
                      className="px-4 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-semibold hover:border-[#32b0b0] hover:text-[#1e9090] transition-all focus:border-[#32b0b0] focus:text-[#1e9090]"
                    >
                      {size.sizeLabel}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Measurements (disabled) */}
            <div className="mb-8 p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 flex items-center gap-3 opacity-60">
              <AlertCircle className="h-5 w-5 text-[#9469ec] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-700">مقاسات مخصصة</p>
                <p className="text-xs text-slate-400">هذه الخدمة قيد التطوير وستكون متاحة قريباً</p>
              </div>
              <span className="badge-coming-soon ms-auto shrink-0">قريباً</span>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button size="lg" className="flex-1 gap-2">
                <ShoppingCart className="h-5 w-5" />
                أضف إلى السلة
              </Button>
              <Button size="lg" variant="outline">
                اشترِ الآن
              </Button>
            </div>

            {/* Description */}
            {product.descriptionAr && (
              <div className="mt-10 border-t border-slate-100 pt-8">
                <h2 className="font-bold mb-4 text-lg">الوصف</h2>
                <p className="text-slate-600 leading-loose text-sm whitespace-pre-wrap">{product.descriptionAr}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
