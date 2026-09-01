import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { StoryForm } from "@/components/admin/StoryForm";

async function getActiveCategories() {
  return db
    .select({ id: categories.id, nameAr: categories.nameAr, name: categories.name })
    .from(categories)
    .where(eq(categories.status, "active"));
}

export default async function NewStoryPage() {
  const cats = await getActiveCategories();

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
          <h1 className="text-xl font-bold text-slate-800">إضافة قصة نجاح</h1>
          <p className="text-sm text-slate-500">أضف قصة جديدة لعميل كومفاب</p>
        </div>
      </div>

      <StoryForm categories={cats} />
    </div>
  );
}
