import { notFound } from "next/navigation";
import Link from "next/link";
import { categoryService } from "@/lib/services/category.service";
import { productService } from "@/lib/services/product.service";
import { ProductGrid } from "@/components/organisms/ProductGrid";
import { Pagination } from "@/components/atoms/Pagination";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { EmptyState } from "@/components/atoms/EmptyState";
import { ChevronRight, Mail, Package } from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const cat = await categoryService.getBySlug(slug);
    if (!cat) return { title: "قسم غير موجود" };
    return {
      title: `${cat.nameAr || cat.name} | ComFab`,
      description: cat.descriptionAr || `تصفح منتجات ${cat.nameAr || cat.name} الطبية`,
    };
  } catch {
    return { title: "قسم" };
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);

  let category;
  try {
    category = await categoryService.getBySlug(slug);
  } catch {
    category = null;
  }

  if (!category) notFound();

  const isComingSoon = category.status !== "active";
  const currentPage = Number(sp.page ?? 1);
  const sortBy = (sp.sortBy as "newest" | "price_asc" | "price_desc") ?? "newest";

  if (isComingSoon) {
    return (
      <main className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="container mx-auto px-4 py-24 text-center max-w-2xl">
          <div className="w-20 h-20 bg-[var(--primary)]/8 rounded-3xl flex items-center justify-center mx-auto mb-8">
            <Package className="h-10 w-10 text-[var(--primary)]" />
          </div>
          <div className="badge-coming-soon mb-6 mx-auto w-fit">قادم قريباً</div>
          <h1 className="font-heading text-3xl md:text-4xl font-extrabold mb-4 text-[var(--on-surface)]">
            {category.nameAr || category.name}
          </h1>
          <p className="text-[var(--on-surface-variant)] mb-8 leading-relaxed">
            {category.comingSoonMessageAr ||
              "نعمل على تطوير هذا القسم وسيكون متاحاً قريباً. سجل بريدك الإلكتروني لتكون أول من يعلم!"}
          </p>

          <div className="bg-white rounded-2xl border border-[var(--outline-variant)]/20 p-8 shadow-sm max-w-md mx-auto mb-8">
            <Mail className="h-8 w-8 text-[var(--primary)] mx-auto mb-4" />
            <h3 className="font-bold mb-4 text-[var(--on-surface)]">أعلمني عند الإطلاق</h3>
            <form className="flex gap-3" action="/api/newsletter" method="POST">
              <input
                type="email"
                name="email"
                placeholder="بريدك الإلكتروني"
                className="flex-1 rounded-xl border border-[var(--outline-variant)]/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
                required
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-bold hover:bg-[var(--primary-container)] transition-colors"
              >
                إرسال
              </button>
            </form>
          </div>

          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--on-surface-variant)] hover:text-[var(--primary)] transition-colors"
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
            الرجوع للأقسام
          </Link>
        </div>
      </main>
    );
  }

  let products: Awaited<ReturnType<typeof productService.list>> = {
    data: [],
    pagination: { total: 0, pages: 1, page: 1, limit: 12 },
  };
  try {
    products = await productService.list({
      page: currentPage,
      limit: 12,
      category: slug,
      sortBy,
      status: "active",
    });
  } catch {
    /* keep empty */
  }

  const { page: _p, ...paginationExtra } = sp;
  const filteredExtra = Object.fromEntries(
    Object.entries(paginationExtra).filter(([, v]) => v !== undefined && v !== "")
  );

  const productItems = products.data.map((p) => ({
    id: p.id,
    name: p.name,
    nameAr: p.nameAr,
    slug: p.slug,
    basePrice: p.basePrice,
    images: p.images as string[],
    shortDescriptionAr: p.shortDescriptionAr,
    isActive: p.isActive,
  }));

  return (
    <main className="min-h-screen" dir="rtl">
      {/* Breadcrumb + header */}
      <header className="pt-24 pb-10 px-4 md:px-8 lg:px-16 bg-[var(--surface-container-low)]">
        <nav className="flex items-center gap-2 text-xs text-[var(--outline)] mb-5 uppercase tracking-widest">
          <Link href="/" className="hover:text-[var(--secondary)] transition-colors">الرئيسية</Link>
          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-0 ltr:rotate-180 opacity-40" />
          <Link href="/categories" className="hover:text-[var(--secondary)] transition-colors">الأقسام</Link>
          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-0 ltr:rotate-180 opacity-40" />
          <span className="text-[var(--on-surface)] font-semibold">{category.nameAr || category.name}</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <SectionLabel className="mb-2">القسم</SectionLabel>
            <h1 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tight text-[var(--on-surface)]">
              {category.nameAr || category.name}
            </h1>
            {category.descriptionAr && (
              <p className="text-[var(--on-surface-variant)] mt-2 max-w-lg leading-relaxed text-sm">
                {category.descriptionAr}
              </p>
            )}
          </div>
          <span className="text-xs text-[var(--outline)] font-medium uppercase tracking-widest self-start md:self-auto">
            {products.pagination.total} منتج
          </span>
        </div>
      </header>

      <div className="px-4 md:px-8 lg:px-16 pb-20 pt-10">
        {/* Sub-categories tabs */}
        {category.children && category.children.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            <span className="px-4 py-2 rounded-full text-xs font-bold bg-[var(--primary)] text-white">الكل</span>
            {category.children.map((child) => (
              <Link
                key={child.id}
                href={`/categories/${child.slug}`}
                className="px-4 py-2 rounded-full text-xs font-medium bg-[var(--surface-container)] text-[var(--on-surface-variant)] hover:bg-[var(--primary)]/10 hover:text-[var(--primary)] transition-colors"
              >
                {child.nameAr || child.name}
              </Link>
            ))}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-10">
          {/* Filter sidebar — reuse the same component but route to category path */}
          <aside className="hidden lg:block w-64 xl:w-72 flex-shrink-0">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pe-2 space-y-8 pb-4">
              {/* Sort only since we're already filtered by category */}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--on-surface)] mb-3 flex items-center gap-2">
                  <svg className="h-4 w-4 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M6 12h12M9 17h6" />
                  </svg>
                  الترتيب
                </p>
                <form method="GET" action={`/categories/${slug}`}>
                  <select
                    name="sortBy"
                    defaultValue={sortBy}
                    onChange={(e) => {
                      const form = e.currentTarget.form;
                      if (form) form.submit();
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-container-high)] text-sm text-[var(--on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 appearance-none cursor-pointer"
                  >
                    <option value="newest">الأحدث</option>
                    <option value="price_asc">السعر: من الأقل</option>
                    <option value="price_desc">السعر: من الأعلى</option>
                  </select>
                </form>
              </div>
            </div>
          </aside>

          {/* Products */}
          <div className="flex-grow min-w-0">
            {products.data.length > 0 ? (
              <>
                <p className="text-xs text-[var(--outline)] font-medium mb-6 uppercase tracking-widest">
                  عرض {Math.min((currentPage - 1) * 12 + 1, products.pagination.total)}–{Math.min(currentPage * 12, products.pagination.total)} من {products.pagination.total} منتج
                </p>
                <ProductGrid products={productItems} />
                <Pagination
                  page={products.pagination.page}
                  pages={products.pagination.pages}
                  total={products.pagination.total}
                  basePath={`/categories/${slug}`}
                  extraParams={filteredExtra}
                />
              </>
            ) : (
              <EmptyState
                icon={Package}
                title="لا توجد منتجات"
                description="لم يتم إضافة منتجات في هذا القسم بعد"
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
