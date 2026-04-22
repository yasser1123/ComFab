import { notFound } from "next/navigation";
import Link from "next/link";
import { categoryService } from "@/lib/services/category.service";
import { productService } from "@/lib/services/product.service";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import { ChevronRight, Mail } from "lucide-react";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let category;
  try {
    category = await categoryService.getBySlug(slug);
  } catch {
    category = null;
  }

  if (!category) notFound();

  const isComingSoon = category.status !== "active";

  if (isComingSoon) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="container mx-auto px-4 py-24 text-center max-w-2xl">
          <div className="w-24 h-24 gradient-primary rounded-3xl flex items-center justify-center text-4xl mx-auto mb-8 shadow-gradient">
            🏥
          </div>
          <div className="badge-coming-soon mb-6 mx-auto w-fit">قادم قريباً</div>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-4">
            {category.nameAr || category.name}
          </h1>
          <p className="text-slate-500 mb-8 leading-relaxed">
            {category.comingSoonMessageAr ||
              "نعمل على تطوير هذا القسم وسيكون متاحاً قريباً. سجل بريدك الإلكتروني لتكون أول من يعلم!"}
          </p>

          {/* Email signup */}
          <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm max-w-md mx-auto">
            <Mail className="h-8 w-8 text-[#9469ec] mx-auto mb-4" />
            <h3 className="font-bold mb-4">أعلمني عند الإطلاق</h3>
            <form className="flex gap-3" action="/api/newsletter" method="POST">
              <input
                type="email"
                name="email"
                placeholder="بريدك الإلكتروني"
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0]"
                required
              />
              <Button type="submit">إرسال</Button>
            </form>
          </div>

          <div className="mt-8">
            <Button variant="outline" asChild>
              <Link href="/categories">← الرجوع للأقسام</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  let products: Awaited<ReturnType<typeof productService.list>> = { data: [], pagination: { total: 0, pages: 1, page: 1, limit: 20 } };
  try {
    products = await productService.list({
      page: 1,
      limit: 20,
      category: slug,
      sortBy: "newest",
      status: "active",
    });
  } catch {
    /* empty */
  }

  return (
    <main className="min-h-screen">
      {/* Breadcrumb */}
      <div className="gradient-section border-b border-[#32b0b0]/10 py-12">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-slate-500 mb-4">
            <Link href="/" className="hover:text-[#1e9090] transition-colors">الرئيسية</Link>
            <ChevronRight className="h-4 w-4 rotate-180 rtl:rotate-0" />
            <Link href="/categories" className="hover:text-[#1e9090] transition-colors">الأقسام</Link>
            <ChevronRight className="h-4 w-4 rotate-180 rtl:rotate-0" />
            <span className="text-slate-800 font-medium">{category.nameAr || category.name}</span>
          </nav>

          <h1 className="text-3xl md:text-4xl font-extrabold mb-2">
            {category.nameAr || category.name}
          </h1>
          {category.descriptionAr && (
            <p className="text-slate-500 max-w-xl leading-relaxed">{category.descriptionAr}</p>
          )}
          <div className="mt-4 flex items-center gap-3">
            <span className="badge-active">{products.pagination.total} منتج</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Sub-categories */}
        {category.children && category.children.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-10">
            <button className="px-4 py-2 rounded-xl text-sm font-medium gradient-primary text-white">الكل</button>
            {category.children.map((child) => (
              <button
                key={child.id}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 text-slate-600 hover:bg-[#32b0b0]/10 hover:text-[#1e9090] transition-colors"
              >
                {child.nameAr || child.name}
              </button>
            ))}
          </div>
        )}

        {products.data.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.data.map((product) => (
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
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">📦</div>
            <p className="text-slate-500 font-medium">لا توجد منتجات بعد في هذا القسم</p>
            <p className="text-sm text-slate-400 mt-2">يتم إضافة المنتجات قريباً</p>
          </div>
        )}
      </div>
    </main>
  );
}
