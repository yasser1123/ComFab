import type { Metadata } from "next";
import { db } from "@/lib/db";
import { successStories, categories } from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { Button } from "@/components/ui/button";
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
    <main className="min-h-screen">
      {/* Hero */}
      <div className="relative overflow-hidden gradient-hero text-white py-20">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 50%, #32b0b0 0%, transparent 60%), radial-gradient(circle at 70% 30%, #9469ec 0%, transparent 50%)",
          }}
        />
        <div className="relative container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-teal text-sm font-semibold mb-6 mx-auto">
            <span className="w-2 h-2 rounded-full bg-[#32b0b0] animate-pulse" />
            قصص نجاح حقيقية
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            قصص نجاح عملائنا
          </h1>
          <p className="text-white/70 max-w-lg mx-auto leading-relaxed">
            اكتشف كيف ساعدت منتجاتنا في تحسين حياة مرضانا وتسريع رحلة تعافيهم
          </p>
        </div>
        <div className="absolute bottom-0 start-0 end-0">
          <svg
            viewBox="0 0 1440 60"
            className="w-full h-auto fill-white"
            preserveAspectRatio="none"
          >
            <path d="M0,40L48,36C96,32,192,24,288,24C384,24,480,32,576,34C672,36,768,32,864,28C960,24,1056,20,1152,20C1248,20,1344,24,1392,26L1440,28L1440,60L0,60Z" />
          </svg>
        </div>
      </div>

      <div className="container mx-auto px-4 py-14">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mb-14 text-center">
          {[
            { value: "500+", label: "قصة نجاح" },
            { value: "98%", label: "رضا المرضى" },
            { value: "5+", label: "سنوات خبرة" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-5 rounded-2xl gradient-section border border-[#32b0b0]/10"
            >
              <div className="text-2xl font-extrabold gradient-text">
                {stat.value}
              </div>
              <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Category Filter */}
        {storyCategories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            <Link
              href="/success-stories"
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                !categoryId
                  ? "gradient-primary text-white shadow-gradient"
                  : "bg-slate-100 text-slate-600 hover:bg-[#32b0b0]/10 hover:text-[#1e9090]"
              }`}
            >
              الكل
            </Link>
            {storyCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/success-stories?category=${cat.id}`}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  categoryId === cat.id
                    ? "gradient-primary text-white shadow-gradient"
                    : "bg-slate-100 text-slate-600 hover:bg-[#32b0b0]/10 hover:text-[#1e9090]"
                }`}
              >
                {cat.nameAr}
              </Link>
            ))}
          </div>
        )}

        {/* Stories Grid */}
        {useRealData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stories.map((story, i) => (
              <Link
                key={story.id}
                href={`/success-stories/${story.id}`}
                className="relative bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg hover:shadow-[#9469ec]/10 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="h-1 gradient-primary" />
                {story.afterImages && story.afterImages.length > 0 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={story.afterImages[0]}
                    alt={story.titleAr}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-24 gradient-section flex items-center justify-center">
                    <span className="text-4xl">{emojis[i % emojis.length]}</span>
                  </div>
                )}
                <div className="p-6">
                  {story.category?.nameAr && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#32b0b0]/10 text-[#1e9090] text-xs font-semibold mb-3">
                      {story.category.nameAr}
                    </div>
                  )}
                  <h3 className="text-base font-bold text-slate-800 mb-2 line-clamp-2">
                    {story.titleAr || story.title}
                  </h3>
                  {story.excerptAr && (
                    <p className="text-sm text-slate-500 leading-relaxed line-clamp-3 mb-4">
                      &ldquo;{story.excerptAr}&rdquo;
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold gradient-text">
                      — {story.isAnonymous ? "مريض مجهول" : story.patientName}
                    </span>
                    <span className="text-xs text-[#9469ec] font-medium group-hover:underline">
                      اقرأ المزيد
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {placeholderStories.map((story) => (
              <div
                key={story.id}
                className="relative bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg hover:shadow-[#9469ec]/10 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="h-1 gradient-primary" />
                <div className="p-8">
                  <div className="text-5xl mb-5">{story.emoji}</div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#32b0b0]/10 text-[#1e9090] text-xs font-semibold mb-4">
                    {story.categoryNameAr}
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-3">
                    {story.titleAr}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed mb-5">
                    &ldquo;{story.excerptAr}&rdquo;
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold gradient-text">
                      — {story.patientName}
                    </span>
                    <span className="text-xs text-slate-300 font-medium">
                      مريض مجهول
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="mt-20 text-center gradient-section rounded-3xl p-12 border border-[#32b0b0]/10">
          <h2 className="text-2xl font-extrabold mb-4">
            هل لديك قصة نجاح مع كومفاب؟
          </h2>
          <p className="text-slate-500 mb-8 max-w-md mx-auto">
            شارك تجربتك وساعد الآخرين في اتخاذ قرارهم الصحيح
          </p>
          <Button size="lg" asChild>
            <Link href="/contact">شارك قصتك</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
