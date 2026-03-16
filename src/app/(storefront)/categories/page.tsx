import { useTranslations } from "next-intl";
import { CategoryCard } from "@/components/storefront/CategoryCart";
import { categoryService } from "@/lib/services/category.service";

export default async function CategoriesPage() {
  let categories: Awaited<ReturnType<typeof categoryService.listRoots>> = [];

  try {
    categories = await categoryService.listRoots("all");
  } catch {
    categories = [];
  }

  const active = categories.filter((c) => c.status === "active");
  const upcoming = categories.filter((c) => c.status !== "active");

  return (
    <main className="min-h-screen">
      {/* Header */}
      <div className="gradient-section border-b border-[#32b0b0]/10 py-12">
        <div className="container mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#32b0b0]/10 text-[#1e9090] text-sm font-semibold mb-4">
            أقسامنا
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2">الأقسام الطبية</h1>
          <p className="text-slate-500 max-w-lg">
            مجموعة متكاملة من الملابس الطبية الضاغطة لمختلف الاحتياجات الطبية
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-14">
        {/* Active */}
        {active.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center gap-3 mb-8">
              <h2 className="text-2xl font-extrabold">الأقسام المتاحة</h2>
              <span className="badge-active">{active.length} قسم</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {active.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  name={cat.name}
                  nameAr={cat.nameAr}
                  slug={cat.slug}
                  status={cat.status}
                  imageUrl={cat.imageUrl}
                  descriptionAr={cat.descriptionAr}
                  comingSoonMessageAr={cat.comingSoonMessageAr}
                />
              ))}
            </div>
          </section>
        )}

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-8">
              <h2 className="text-2xl font-extrabold">قادم قريباً</h2>
              <span className="badge-coming-soon">{upcoming.length} قسم</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {upcoming.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  name={cat.name}
                  nameAr={cat.nameAr}
                  slug={cat.slug}
                  status={cat.status}
                  imageUrl={cat.imageUrl}
                  descriptionAr={cat.descriptionAr}
                  comingSoonMessageAr={cat.comingSoonMessageAr}
                />
              ))}
            </div>
          </section>
        )}

        {/* Fallback if no DB data yet */}
        {categories.length === 0 && (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🏥</div>
            <p className="text-slate-500">الأقسام تُضاف قريباً من لوحة الإدارة</p>
          </div>
        )}
      </div>
    </main>
  );
}
