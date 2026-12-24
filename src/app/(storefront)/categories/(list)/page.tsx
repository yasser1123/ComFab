import { categoryService } from "@/lib/services/category.service";
import { CategoryCard } from "@/components/molecules/CategoryCard";
import { Heading } from "@/components/atoms/Heading";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { Badge } from "@/components/atoms/Badge";
import { EmptyState } from "@/components/atoms/EmptyState";
import { Package } from "lucide-react";

export const revalidate = 300; // Cache categories page for 5 minutes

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
    <main className="min-h-screen" dir="rtl">
      {/* Header */}
      <header className="pt-28 pb-12 px-4 md:px-8 lg:px-16">
        <SectionLabel className="mb-2">أقسامنا</SectionLabel>
        <h1 className="font-heading font-extrabold text-5xl md:text-6xl tracking-tight text-[var(--on-surface)] mb-4">
          الأقسام{" "}
          <span className="text-[var(--primary)] italic font-light">الطبية</span>
        </h1>
        <p className="text-[var(--on-surface-variant)] text-lg max-w-xl leading-relaxed">
          مجموعة متكاملة من الملابس الطبية الضاغطة لمختلف الاحتياجات الطبية
        </p>
      </header>

      <div className="px-4 md:px-8 lg:px-16 pb-20">
        {/* Active categories */}
        {active.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center gap-4 mb-8">
              <Heading level={2}>الأقسام المتاحة</Heading>
              <Badge variant="active" size="lg">{active.length} قسم</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {active.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  name={cat.name}
                  nameAr={cat.nameAr}
                  slug={cat.slug}
                  status={cat.status}
                  imageUrl={cat.imageUrl}
                  descriptionAr={cat.descriptionAr ?? ""}
                  comingSoonMessageAr={cat.comingSoonMessageAr ?? ""}
                />
              ))}
            </div>
          </section>
        )}

        {/* Upcoming categories */}
        {upcoming.length > 0 && (
          <section>
            <div className="flex items-center gap-4 mb-8">
              <Heading level={2}>قادم قريباً</Heading>
              <Badge variant="default" size="lg">{upcoming.length} قسم</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {upcoming.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  name={cat.name}
                  nameAr={cat.nameAr}
                  slug={cat.slug}
                  status={cat.status}
                  imageUrl={cat.imageUrl}
                  descriptionAr={cat.descriptionAr ?? ""}
                  comingSoonMessageAr={cat.comingSoonMessageAr ?? ""}
                />
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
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
