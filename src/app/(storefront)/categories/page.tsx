import { categoryService } from "@/lib/services/category.service";
import { CategoryCard } from "@/components/molecules/CategoryCard";
import { Heading } from "@/components/atoms/Heading";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { Badge } from "@/components/atoms/Badge";
import { EmptyState } from "@/components/atoms/EmptyState";
import { Package } from "lucide-react";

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
    <main className="min-h-screen bg-mesh">
      {/* Header */}
      <div className="bg-[var(--surface-container-low)] border-b border-[var(--outline-variant)]/10 py-16 relative overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[var(--primary)]/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <SectionLabel className="mb-4">أقسامنا</SectionLabel>
          <Heading level={1} className="mb-4">الأقسام الطبية</Heading>
          <p className="text-[var(--on-surface-variant)] text-lg max-w-xl leading-relaxed">
            مجموعة متكاملة من الملابس الطبية الضاغطة لمختلف الاحتياجات الطبية
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 py-16">
        {/* Active */}
        {active.length > 0 && (
          <section className="mb-20">
            <div className="flex items-center gap-4 mb-10">
              <Heading level={2}>الأقسام المتاحة</Heading>
              <Badge variant="active" size="lg">{active.length} قسم</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {active.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  name={cat.name}
                  nameAr={cat.nameAr}
                  slug={cat.slug}
                  status={cat.status as "active" | "coming_soon"}
                  descriptionAr={cat.descriptionAr ?? ""}
                />
              ))}
            </div>
          </section>
        )}

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <section>
            <div className="flex items-center gap-4 mb-10">
              <Heading level={2}>قادم قريباً</Heading>
              <Badge variant="default" size="lg">{upcoming.length} قسم</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {upcoming.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  name={cat.name}
                  nameAr={cat.nameAr}
                  slug={cat.slug}
                  status={cat.status as "active" | "coming_soon"}
                  descriptionAr={cat.descriptionAr ?? ""}
                />
              ))}
            </div>
          </section>
        )}

        {/* Fallback if no DB data yet */}
        {categories.length === 0 && (
          <div className="py-24">
            <EmptyState
              icon={Package}
              title="لم يتم إضافة أقسام"
              description="الأقسام تُضاف قريباً من لوحة الإدارة"
            />
          </div>
        )}
      </div>
    </main>
  );
}
