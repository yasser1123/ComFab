import type { Metadata } from "next";
import { db } from "@/lib/db";
import { successStories, categories } from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { Heading } from "@/components/atoms/Heading";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { StoryCard } from "@/components/molecules/StoryCard";
import { EmptyState } from "@/components/atoms/EmptyState";
import { Button } from "@/components/atoms/Button";
import Link from "next/link";
import Image from "next/image";
import { BookOpen } from "lucide-react";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "قصص نجاح عملائنا | ComFab",
  description:
    "اكتشف كيف ساعدت منتجات كومفاب الطبية الضاغطة في تحسين حياة مرضانا وتسريع رحلة تعافيهم. قصص حقيقية من عملاء راضين.",
};

async function getPublishedStories(categoryId?: string) {
  try {
    const conditions = [eq(successStories.status, "published")];
    if (categoryId) {
      conditions.push(eq(successStories.categoryId, categoryId));
    }
    const rows = await db
      .select({
        story: successStories,
        category: { id: categories.id, nameAr: categories.nameAr, slug: categories.slug },
      })
      .from(successStories)
      .leftJoin(categories, eq(successStories.categoryId, categories.id))
      .where(and(...conditions))
      .orderBy(successStories.sortOrder, desc(successStories.createdAt));

    return rows.map((r) => ({ ...r.story, category: r.category }));
  } catch {
    return [];
  }
}

async function getStoryCategories() {
  try {
    return await db
      .selectDistinct({ id: categories.id, nameAr: categories.nameAr, name: categories.name })
      .from(categories)
      .innerJoin(
        successStories,
        and(eq(successStories.categoryId, categories.id), eq(successStories.status, "published"))
      );
  } catch {
    return [];
  }
}

type Props = { searchParams: Promise<{ category?: string }> };

export default async function SuccessStoriesPage({ searchParams }: Props) {
  const { category: categoryId } = await searchParams;
  const [stories, storyCategories] = await Promise.all([
    getPublishedStories(categoryId),
    getStoryCategories(),
  ]);

  // Featured story: first story with an image
  const featuredStory = stories.find((s) => s.afterImages?.[0]) ?? stories[0];
  const gridStories = featuredStory ? stories.filter((s) => s.id !== featuredStory.id) : stories;

  return (
    <main className="min-h-screen" dir="rtl">
      {/* ── Stitch-style editorial hero ───────────────────────── */}
      <section className="relative min-h-[75vh] flex items-center px-4 md:px-8 lg:px-16 overflow-hidden pt-24 pb-16">
        {/* Diagonal bg panel — right side */}
        <div className="absolute top-0 start-0 w-1/2 h-full bg-[var(--surface-container-low)] rounded-be-[120px] -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full max-w-7xl mx-auto">
          {/* Left: Text */}
          <div className="lg:col-span-6 z-10">
            <SectionLabel className="mb-4">
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5" />
                قصص حقيقية
              </span>
            </SectionLabel>
            <h1 className="font-heading text-5xl md:text-7xl font-extrabold leading-[0.9] tracking-tighter text-[var(--on-surface)] mb-6">
              دقة في{" "}
              <span className="text-[var(--primary)] italic font-light">التعافي.</span>
            </h1>
            <p className="text-lg text-[var(--on-surface-variant)] max-w-md leading-relaxed mb-8">
              قصص حقيقية من مرضى استعانوا بمنتجات كومفاب في رحلتهم نحو الشفاء الكامل.
            </p>
            <div className="flex items-center gap-4 flex-wrap">
              <Link
                href="/products"
                className="bg-[var(--primary)] text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-lg shadow-[var(--primary)]/20 hover:shadow-[var(--primary)]/40 transition-all"
              >
                تصفح المنتجات
              </Link>
              <Link
                href="/contact"
                className="text-[var(--primary)] font-bold text-sm flex items-center gap-2 group"
              >
                شارك قصتك
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </div>

          {/* Right: Featured story image */}
          <div className="lg:col-span-6 relative">
            {featuredStory?.afterImages?.[0] ? (
              <div className="aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl relative">
                <Image
                  src={featuredStory.afterImages[0]}
                  alt={featuredStory.titleAr || "قصة نجاح"}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--primary)]/30 to-transparent" />
                {/* Featured story caption */}
                <div className="absolute bottom-6 start-6 end-6 backdrop-blur-md bg-white/20 border border-white/30 rounded-2xl p-4">
                  <p className="text-white font-bold text-sm line-clamp-2">
                    {featuredStory.titleAr}
                  </p>
                  <p className="text-white/70 text-xs mt-1">
                    {featuredStory.isAnonymous ? "مريض مجهول" : featuredStory.patientName}
                  </p>
                </div>
              </div>
            ) : (
              <div className="aspect-[4/5] rounded-[2rem] bg-[var(--surface-container)] flex items-center justify-center">
                <BookOpen className="h-20 w-20 text-[var(--outline-variant)] opacity-30" />
              </div>
            )}

            {/* Floating stat card */}
            <div className="absolute -bottom-6 -end-4 backdrop-blur-md bg-white/80 border border-white/30 rounded-2xl p-5 shadow-xl max-w-[180px]">
              <div className="text-3xl font-heading font-bold text-[var(--secondary)] mb-1">98.4%</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--on-surface-variant)]">
                رضا المرضى
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pull quote ──────────────────────────────────────────── */}
      <section className="py-20 px-4 md:px-8 bg-[var(--surface-container)]">
        <div className="max-w-4xl mx-auto text-center">
          <span className="text-[var(--primary)] text-6xl font-black opacity-20 leading-none block mb-4">
            &ldquo;
          </span>
          <blockquote className="font-heading text-2xl md:text-4xl font-light leading-snug text-[var(--on-surface)] italic mb-8">
            لم تُحسّن منتجات كومفاب عملية تعافيّ فحسب، بل أعادت إليّ الثقة بنفسي وأعادت حياتي.
          </blockquote>
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--primary-fixed)] flex items-center justify-center font-bold text-[var(--on-primary-fixed)] text-sm">
              م.أ
            </div>
            <div className="text-start">
              <p className="text-sm font-bold text-[var(--on-surface)]">م. أ — مريض سابق</p>
              <p className="text-xs text-[var(--outline)]">مصر، 2024</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stories grid ─────────────────────────────────────────── */}
      <section className="px-4 md:px-8 lg:px-16 py-20">
        {/* Category filter pills */}
        {storyCategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 mb-12">
            <Link
              href="/success-stories"
              className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                !categoryId
                  ? "bg-[var(--primary)] text-white shadow-md"
                  : "bg-[var(--surface-container)] text-[var(--on-surface-variant)] hover:bg-[var(--primary)]/10 hover:text-[var(--primary)]"
              }`}
            >
              الكل
            </Link>
            {storyCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/success-stories?category=${cat.id}`}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                  categoryId === cat.id
                    ? "bg-[var(--primary)] text-white shadow-md"
                    : "bg-[var(--surface-container)] text-[var(--on-surface-variant)] hover:bg-[var(--primary)]/10 hover:text-[var(--primary)]"
                }`}
              >
                {cat.nameAr}
              </Link>
            ))}
          </div>
        )}

        {stories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gridStories.map((story) => (
              <StoryCard
                key={story.id}
                id={story.id}
                title={story.titleAr || story.title}
                excerpt={story.excerptAr || ""}
                imageUrl={story.afterImages?.[0]}
                author={story.isAnonymous ? "مريض مجهول" : story.patientName || "مجهول"}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={BookOpen}
            title="لا توجد قصص نجاح بعد"
            description="نعمل على جمع قصص مرضانا وسنشاركها معكم قريباً"
          />
        )}
      </section>

      {/* ── CTA ──────────────────────────────────────────────────── */}
      {stories.length > 0 && (
        <section className="px-4 md:px-8 lg:px-16 pb-20">
          <div className="bg-[var(--surface-container-low)] rounded-[2.5rem] p-10 md:p-16 border border-[var(--outline-variant)]/10 text-center max-w-2xl mx-auto">
            <Heading level={2} className="mb-4">
              هل لديك قصة نجاح مع كومفاب؟
            </Heading>
            <p className="text-[var(--on-surface-variant)] mb-8 leading-relaxed">
              شارك تجربتك وساعد الآخرين في اتخاذ قرارهم الصحيح
            </p>
            <Button size="xl" asChild>
              <Link href="/contact">شارك قصتك</Link>
            </Button>
          </div>
        </section>
      )}
    </main>
  );
}
