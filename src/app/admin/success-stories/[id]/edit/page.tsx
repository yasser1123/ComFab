import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/authz";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { successStoriesService } from "@/lib/services/stories.service";
import { StoryForm } from "@/components/admin/StoryForm";

async function getActiveCategories() {
  return db
    .select({ id: categories.id, nameAr: categories.nameAr, name: categories.name })
    .from(categories)
    .where(eq(categories.status, "active"));
}

type Props = { params: Promise<{ id: string }> };

export default async function EditStoryPage({ params }: Props) {
  await requireAdminPage();
  const { id } = await params;
  const [story, cats] = await Promise.all([
    successStoriesService.getById(id),
    getActiveCategories(),
  ]);

  if (!story) notFound();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild className="h-9 w-9">
          <Link href="/admin/success-stories">
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-xl font-bold text-slate-800">تعديل القصة</h1>
          <p className="text-sm text-slate-500 line-clamp-1">
            {story.titleAr || story.title}
          </p>
        </div>
      </div>

      <StoryForm categories={cats} story={story} />
    </div>
  );
}
