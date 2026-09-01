import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { successStories, categories } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import Link from "next/link";
import { ArrowRight, Calendar, Tag } from "lucide-react";
import { Button } from "@/components/atoms/Button";

async function getStory(id: string) {
  try {
    const rows = await db
      .select({
        story: successStories,
        category: {
          id: categories.id,
          nameAr: categories.nameAr,
          name: categories.name,
          slug: categories.slug,
        },
      })
      .from(successStories)
      .leftJoin(categories, eq(successStories.categoryId, categories.id))
      .where(
        and(eq(successStories.id, id), eq(successStories.status, "published"))
      )
      .limit(1);

    return rows[0] ? { ...rows[0].story, category: rows[0].category } : null;
  } catch {
    return null;
  }
}

type Props = { params: Promise<{ id: string }> };

export default async function StoryDetailPage({ params }: Props) {
  const { id } = await params;
  const story = await getStory(id);

  if (!story) notFound();

  const patientLabel = story.isAnonymous
    ? "مريض مجهول"
    : story.patientName ?? "مريض";

  const hasBeforeAfter =
    (story.beforeImages?.length ?? 0) > 0 ||
    (story.afterImages?.length ?? 0) > 0;

  return (
    <main className="min-h-screen">
      {/* Top accent */}
      <div className="h-1 gradient-primary" />

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-5">
        <nav className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="hover:text-[#32b0b0] transition-colors">
            الرئيسية
          </Link>
          <span>/</span>
          <Link
            href="/success-stories"
            className="hover:text-[#32b0b0] transition-colors"
          >
            قصص النجاح
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-medium line-clamp-1">
            {story.titleAr || story.title}
          </span>
        </nav>
      </div>

      <div className="container mx-auto px-4 pb-16 max-w-4xl">
        {/* Header */}
        <div className="mb-10">
          {story.category?.nameAr && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#32b0b0]/10 text-[#1e9090] text-xs font-semibold mb-4">
              <Tag className="h-3 w-3" />
              {story.category.nameAr}
            </div>
          )}
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 leading-tight">
            {story.titleAr || story.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
                {patientLabel[0]}
              </span>
              {patientLabel}
            </span>
            {story.treatmentDate && (
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#32b0b0]" />
                {new Date(story.treatmentDate).toLocaleDateString("ar-EG", {
                  year: "numeric",
                  month: "long",
                })}
              </span>
            )}
          </div>
        </div>

        {/* Patient Quote */}
        {story.patientQuoteAr && (
          <blockquote className="my-10 p-8 gradient-section rounded-2xl border border-[#32b0b0]/15 relative">
            <div className="absolute top-4 start-6 text-6xl text-[#32b0b0]/20 font-serif leading-none select-none">
              &ldquo;
            </div>
            <p className="text-lg font-medium text-slate-700 leading-relaxed relative z-10 pt-4">
              {story.patientQuoteAr}
            </p>
            <footer className="mt-4 text-sm font-semibold gradient-text">
              — {patientLabel}
            </footer>
          </blockquote>
        )}

        {/* Before / After Gallery */}
        {hasBeforeAfter && (
          <section className="my-12">
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <span className="w-1 h-6 gradient-primary rounded-full inline-block" />
              صور قبل وبعد
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Before */}
              <div>
                <p className="text-sm font-semibold text-slate-500 mb-3 text-center">
                  قبل العلاج
                </p>
                {story.beforeImages && story.beforeImages.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {story.beforeImages.map((url, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        src={url}
                        alt={`قبل ${i + 1}`}
                        className="w-full h-48 object-cover rounded-xl border border-slate-100"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="h-48 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 text-sm">
                    لا توجد صور
                  </div>
                )}
              </div>

              {/* After */}
              <div>
                <p className="text-sm font-semibold text-slate-500 mb-3 text-center">
                  بعد العلاج
                </p>
                {story.afterImages && story.afterImages.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {story.afterImages.map((url, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        src={url}
                        alt={`بعد ${i + 1}`}
                        className="w-full h-48 object-cover rounded-xl border border-slate-100"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="h-48 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 text-sm">
                    لا توجد صور
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Full Story */}
        {(story.fullStoryAr || story.fullStory) && (
          <section className="my-10">
            <h2 className="text-xl font-bold text-slate-800 mb-5 flex items-center gap-2">
              <span className="w-1 h-6 gradient-primary rounded-full inline-block" />
              قصة المريض
            </h2>
            <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed space-y-4">
              {(story.fullStoryAr || story.fullStory)
                ?.split("\n")
                .filter(Boolean)
                .map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
            </div>
          </section>
        )}

        {/* Products Used */}
        {story.productSlugs && story.productSlugs.length > 0 && (
          <section className="my-10 p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <h2 className="text-base font-bold text-slate-700 mb-4">
              المنتجات المستخدمة في العلاج
            </h2>
            <div className="flex flex-wrap gap-2">
              {story.productSlugs.map((slug) => (
                <Link
                  key={slug}
                  href={`/products/${slug}`}
                  className="px-4 py-2 rounded-xl text-sm font-medium border border-[#32b0b0]/30 text-[#1e9090] hover:bg-[#32b0b0]/8 transition-colors"
                >
                  {slug}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Back Button */}
        <div className="mt-12 flex justify-end">
          <Button variant="outline" asChild>
            <Link href="/success-stories" className="flex items-center gap-2">
              <ArrowRight className="h-4 w-4" />
              العودة لقصص النجاح
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
