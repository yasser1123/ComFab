import type { Metadata } from "next";
import { db } from "@/lib/db";
import { successStories, categories } from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { StoryCard } from "@/components/molecules/StoryCard";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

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
        category: {
          id: categories.id,
          nameAr: categories.nameAr,
          slug: categories.slug,
        },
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
        and(
          eq(successStories.categoryId, categories.id),
          eq(successStories.status, "published")
        )
      );
  } catch {
    return [];
  }
}

const placeholderStories = [
  {
    id: "p1",
    titleAr: "تعافٍ سريع بعد عملية شفط الدهون",
    excerptAr: "بعد العملية بأسبوع واحد فقط، شعرت بفرق كبير في الراحة والضغط المناسب. ملابس كومفاب كانت الخيار الصح.",
    patientName: "م.أ",
    isAnonymous: true,
    categoryNameAr: "شفط الدهون",
    emoji: "💪",
  },
  {
    id: "p2",
    titleAr: "علاج ناجح لحروق الوجه",
    excerptAr: "بعد حادثة الحريق، أوصى الطبيب بملابس ضاغطة متخصصة. وجدت ضالتي في كومفاب وكانت النتائج مذهلة.",
    patientName: "س.م",
    isAnonymous: true,
    categoryNameAr: "علاج الحروق",
    emoji: "🌟",
  },
  {
    id: "p3",
    titleAr: "راحة تامة بعد عملية دوالي الأوردة",
    excerptAr: "كنت أعاني من آلام شديدة في الساقين. بعد ارتداء جوارب كومفاب المضغوطة، تحسنت حالتي بشكل ملحوظ.",
    patientName: "ف.ع",
    isAnonymous: true,
    categoryNameAr: "دوالي الأوردة",
    emoji: "🏆",
  },
  {
    id: "p4",
    titleAr: "نتائج رائعة بعد جراحة تجميلية",
    excerptAr: "الضغط المتدرج الذي توفره ملابس كومفاب ساعد جلدي على التعافي بشكل أسرع وأجمل.",
    patientName: "ن.ك",
    isAnonymous: true,
    categoryNameAr: "الجراحة التجميلية",
    emoji: "✨",
  },
  {
    id: "p5",
    titleAr: "دعامة الرقبة الأنسب لي",
    excerptAr: "بعد حادث السيارة احتجت دعامة رقبة مريحة. دعامة كومفاب كانت الأفضل من حيث الجودة والراحة.",
    patientName: "ط.ص",
    isAnonymous: true,
    categoryNameAr: "دعامات الرقبة",
    emoji: "🩹",
  },
  {
    id: "p6",
    titleAr: "شكراً كومفاب على دعمكم",
    excerptAr: "فريق كومفاب ساعدني في اختيار المقاس الصحيح وكانوا متعاونين جداً طوال رحلة علاجي.",
    patientName: "ر.ه",
    isAnonymous: true,
    categoryNameAr: "خدمة العملاء",
    emoji: "💎",
  },
];

type Props = {
  searchParams: Promise<{ category?: string }>;
};

export default async function SuccessStoriesPage({ searchParams }: Props) {
  const { category: categoryId } = await searchParams;
  const [stories, storyCategories] = await Promise.all([
    getPublishedStories(categoryId),
    getStoryCategories(),
  ]);

  const useRealData = stories.length > 0;
  const emojis = ["💪", "🌟", "🏆", "✨", "🩹", "💎", "🌈", "🎯"];

  return (
    <main className="min-h-screen bg-mesh">
      {/* Hero */}
      <div className="relative overflow-hidden gradient-primary text-white py-24 mb-16 shadow-primary-cta">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 50%, white 0%, transparent 60%), radial-gradient(circle at 70% 30%, white 0%, transparent 50%)",
          }}
        />
        <div className="relative container mx-auto px-4 md:px-8 text-center">
          <SectionLabel color="secondary" className="mb-6 mx-auto inline-block border-white/20 text-white bg-white/10 backdrop-blur">
             قصص نجاح حقيقية
          </SectionLabel>
          <Heading level={1} className="mb-6 !text-white">
            قصص نجاح عملائنا
          </Heading>
          <p className="text-white/80 max-w-xl mx-auto leading-relaxed text-lg">
            اكتشف كيف ساعدت منتجاتنا في تحسين حياة مرضانا وتسريع رحلة تعافيهم
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 py-8 mb-20">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-20 text-center">
          {[
            { value: "500+", label: "قصة نجاح" },
            { value: "98%", label: "رضا المرضى" },
            { value: "5+", label: "سنوات خبرة" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="glass-card p-6 rounded-3xl"
            >
              <div className="text-3xl font-extrabold gradient-text mb-1">
                {stat.value}
              </div>
              <div className="text-sm font-medium text-[var(--outline)]">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Category Filter */}
        {storyCategories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
            <Link
              href="/success-stories"
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                !categoryId
                  ? "bg-[var(--primary)] text-white shadow-md shadow-[var(--primary)]/20"
                  : "bg-white text-[var(--on-surface-variant)] hover:bg-[var(--primary)]/10 hover:text-[var(--primary)] border border-[var(--outline-variant)]/20"
              }`}
            >
              الكل
            </Link>
            {storyCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/success-stories?category=${cat.id}`}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                  categoryId === cat.id
                    ? "bg-[var(--primary)] text-white shadow-md shadow-[var(--primary)]/20"
                    : "bg-white text-[var(--on-surface-variant)] hover:bg-[var(--primary)]/10 hover:text-[var(--primary)] border border-[var(--outline-variant)]/20"
                }`}
              >
                {cat.nameAr}
              </Link>
            ))}
          </div>
        )}

        {/* Stories Grid */}
        {useRealData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {stories.map((story, i) => (
              <StoryCard
                 key={story.id}
                 id={story.id}
                 title={story.titleAr || story.title}
                 excerpt={story.excerptAr || ""}
                 imageUrl={story.afterImages?.[0]}
                 author={story.isAnonymous ? "مريض مجهول" : (story.patientName || "مجهول")}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {placeholderStories.map((story) => (
               <StoryCard
                 key={story.id}
                 id={story.id}
                 title={story.titleAr}
                 excerpt={story.excerptAr}
                 author={story.patientName}
                 className="p-6 bg-white" // adding slight padding specifically for emoji placeholders if desired
              />
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="mt-24 text-center bg-[var(--surface-container-low)] rounded-[2.5rem] p-12 md:p-16 border border-[var(--outline-variant)]/10">
          <Heading level={2} className="mb-4">
            هل لديك قصة نجاح مع كومفاب؟
          </Heading>
          <p className="text-[var(--on-surface-variant)] mb-8 max-w-md mx-auto text-lg">
            شارك تجربتك وساعد الآخرين في اتخاذ قرارهم الصحيح
          </p>
          <Button size="xl" asChild>
            <Link href="/contact">شارك قصتك</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
