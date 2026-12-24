import Link from "next/link";
import { Plus, Pencil, Eye, Trash2 } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { successStoriesService } from "@/lib/services/stories.service";

const statusStyles: Record<string, string> = {
  published: "bg-green-100 text-green-700 border-green-200",
  draft: "bg-amber-100 text-amber-700 border-amber-200",
  archived: "bg-slate-100 text-slate-500 border-slate-200",
};

const statusLabels: Record<string, string> = {
  published: "منشور",
  draft: "مسودة",
  archived: "مؤرشف",
};

export default async function AdminStoriesPage() {
  const stories = await successStoriesService.list();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">قصص النجاح</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            إدارة قصص نجاح المرضى — {stories.length} قصة
          </p>
        </div>
        <Button asChild>
          <Link
            href="/admin/success-stories/new"
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            إضافة قصة
          </Link>
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {stories.length === 0 ? (
          <div className="text-center py-24 text-slate-400">
            <div className="text-5xl mb-4">📖</div>
            <p className="text-base font-medium mb-1">لا توجد قصص بعد</p>
            <p className="text-sm mb-6">ابدأ بإضافة أول قصة نجاح لعملائك</p>
            <Button asChild>
              <Link href="/admin/success-stories/new">
                <Plus className="h-4 w-4 me-2" />
                إضافة قصة
              </Link>
            </Button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 text-right">
                <th className="px-6 py-3.5 font-medium">العنوان</th>
                <th className="px-6 py-3.5 font-medium hidden md:table-cell">المريض</th>
                <th className="px-6 py-3.5 font-medium hidden md:table-cell">القسم</th>
                <th className="px-6 py-3.5 font-medium">الحالة</th>
                <th className="px-6 py-3.5 font-medium text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {stories.map((story) => (
                <tr key={story.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-800 line-clamp-1">
                      {story.titleAr || story.title}
                    </div>
                    {story.excerptAr && (
                      <div className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                        {story.excerptAr}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell text-slate-500">
                    {story.isAnonymous ? (
                      <span className="italic">مجهول</span>
                    ) : (
                      story.patientName ?? "—"
                    )}
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell text-slate-500">
                    {(story as { category?: { nameAr?: string } }).category?.nameAr ?? "—"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        statusStyles[story.status] ?? statusStyles.draft
                      }`}
                    >
                      {statusLabels[story.status] ?? story.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-1">
                      {story.status === "published" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          className="h-8 w-8"
                        >
                          <Link
                            href={`/success-stories/${story.id}`}
                            target="_blank"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        asChild
                        className="h-8 w-8"
                      >
                        <Link href={`/admin/success-stories/${story.id}/edit`}>
                          <Pencil className="h-4 w-4" />
                        </Link>
                      </Button>
                      <DeleteStoryButton id={story.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function DeleteStoryButton({ id }: { id: string }) {
  return (
    <form action={`/api/success-stories/${id}`} method="POST">
      <input type="hidden" name="_method" value="DELETE" />
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50"
        type="submit"
        title="حذف"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </form>
  );
}
