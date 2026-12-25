import Link from "next/link";
import { HeroSection } from "@/components/organisms/HeroSection";
import { CategoryCard } from "@/components/molecules/CategoryCard";
import { StoryCard } from "@/components/molecules/StoryCard";
import { Heading } from "@/components/atoms/Heading";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { categoryService } from "@/lib/services/category.service";
import { db } from "@/lib/db";
import { successStories, categories } from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";

export const revalidate = 300;

// Fetch published stories for homepage preview (max 3)
async function getHomeStories() {
  try {
    const rows = await db
      .select({
        story: successStories,
        category: {
          nameAr: categories.nameAr,
        },
      })
      .from(successStories)
      .leftJoin(categories, eq(successStories.categoryId, categories.id))
      .where(eq(successStories.status, "published"))
      .orderBy(successStories.sortOrder, desc(successStories.createdAt))
      .limit(3);

    return rows.map((r) => ({ ...r.story, categoryNameAr: r.category?.nameAr }));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  // Fetch categories and stories in parallel
  const [allCategories, stories] = await Promise.all([
    categoryService.listRoots("all").catch(() => [] as Awaited<ReturnType<typeof categoryService.listRoots>>),
    getHomeStories(),
  ]);

  const activeCategories = allCategories.filter((c) => c.status === "active");
  const displayCategories = allCategories.slice(0, 6);

  return (
    <div className="flex-1" dir="rtl">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <HeroSection
        headlineStart="جودة طبية"
        headlineAccent="بدقة سريرية"
        subtitle="ملابس ضاغطة طبية مصنوعة بأعلى معايير الجودة لتسريع رحلة تعافيك بأمان وراحة تامة."
        primaryCta={{ label: "تسوق الآن", href: "/products" }}
        secondaryCta={{ label: "قصص النجاح", href: "/success-stories" }}
      />

      {/* ── Categories Grid ───────────────────────────────────────── */}
      <section className="py-20 px-4 md:px-8 lg:px-16 bg-[var(--surface-container-low)]">
        <div className="flex items-end justify-between mb-12 gap-4 flex-wrap">
          <div>
            <SectionLabel className="mb-2">أقسامنا</SectionLabel>
            <Heading level={2} className="text-3xl md:text-4xl tracking-tight">
              الأقسام{" "}
              <span className="text-[var(--primary)] italic font-light">الطبية</span>
            </Heading>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)] hover:gap-3 transition-all duration-200 group"
          >
            عرض جميع الأقسام
            <ArrowLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180 group-hover:-translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {displayCategories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {displayCategories.map((cat) => (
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
        ) : (
          /* Fallback static grid if no DB categories yet */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {[
              { slug: "burns-garments", nameAr: "ملابس علاج الحروق", descriptionAr: "أقمشة طبية مقاومة للبكتيريا مصممة لراحة المريض أثناء التعافي", status: "active" as const },
              { slug: "cosmetic-surgery", nameAr: "الجراحة التجميلية", descriptionAr: "ملابس ضاغطة متخصصة لما بعد عمليات التجميل", status: "active" as const },
              { slug: "liposuction", nameAr: "شفط الدهون", descriptionAr: "أقمشة مرنة رباعية الاتجاه مضادة للميكروبات", status: "active" as const },
              { slug: "varicose-veins", nameAr: "دوالي الأوردة", descriptionAr: "جوارب ضاغطة طبية للوقاية والعلاج", status: "active" as const },
              { slug: "neck-holders", nameAr: "دعامات الرقبة", descriptionAr: "دعامات مريحة للتعافي من إصابات الرقبة", status: "active" as const },
              { slug: "hernia-belts", nameAr: "أحزمة الفتق", descriptionAr: "أحزمة دعم طبية متخصصة للفتق", status: "under_development" as const },
            ].map((cat) => (
              <CategoryCard
                key={cat.slug}
                name={cat.nameAr}
                nameAr={cat.nameAr}
                slug={cat.slug}
                status={cat.status}
                descriptionAr={cat.descriptionAr}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── Success Stories — Only show if DB has published stories ── */}
      {stories.length > 0 && (
        <section className="py-20 px-4 md:px-8 lg:px-16 bg-white">
          <div className="text-center mb-12">
            <SectionLabel className="mb-2 flex justify-center">قصص حقيقية</SectionLabel>
            <Heading level={2} className="text-3xl md:text-4xl">
              ماذا يقول{" "}
              <span className="text-[var(--primary)] italic font-light">عملاؤنا</span>
            </Heading>
            <p className="text-[var(--on-surface-variant)] max-w-md mx-auto mt-3 leading-relaxed text-sm">
              تجارب حقيقية من مرضى استعانوا بمنتجات كومفاب في رحلة تعافيهم
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {stories.map((story) => (
              <StoryCard
                key={story.id}
                id={story.id}
                title={story.titleAr || story.title || ""}
                excerpt={story.excerptAr || ""}
                imageUrl={story.afterImages?.[0]}
                author={story.isAnonymous ? "مريض مجهول" : (story.patientName || "مجهول")}
              />
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/success-stories"
              className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)] hover:gap-3 transition-all duration-200"
            >
              عرض جميع القصص
              <ArrowLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
