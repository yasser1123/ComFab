"use client";

import { useState, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/Button";
import { CloudinaryUploadWidget } from "@/components/ui/CloudinaryUploadWidget";
import { Save, Loader2 } from "lucide-react";

type Category = { id: string; nameAr: string; name: string };

type StoryData = {
  id?: string;
  title?: string | null;
  titleAr?: string | null;
  excerpt?: string | null;
  excerptAr?: string | null;
  fullStory?: string | null;
  fullStoryAr?: string | null;
  patientName?: string | null;
  isAnonymous?: boolean | null;
  patientQuote?: string | null;
  patientQuoteAr?: string | null;
  categoryId?: string | null;
  productSlugs?: string[] | null;
  beforeImages?: string[] | null;
  afterImages?: string[] | null;
  status?: string | null;
  consentGiven?: boolean | null;
  sortOrder?: number | null;
};

interface Props {
  categories: Category[];
  story?: StoryData;
}

export function StoryForm({ categories, story }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const isEdit = !!story?.id;

  const [form, setForm] = useState({
    title: story?.title ?? "",
    titleAr: story?.titleAr ?? "",
    excerpt: story?.excerpt ?? "",
    excerptAr: story?.excerptAr ?? "",
    fullStory: story?.fullStory ?? "",
    fullStoryAr: story?.fullStoryAr ?? "",
    patientName: story?.patientName ?? "",
    isAnonymous: story?.isAnonymous ?? true,
    patientQuote: story?.patientQuote ?? "",
    patientQuoteAr: story?.patientQuoteAr ?? "",
    categoryId: story?.categoryId ?? "",
    productSlugs: story?.productSlugs?.join(", ") ?? "",
    status: story?.status ?? "draft",
    consentGiven: story?.consentGiven ?? false,
    sortOrder: story?.sortOrder ?? 0,
  });

  function set(field: string, value: string | boolean | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  const [beforeImages, setBeforeImages] = useState<string[]>(story?.beforeImages ?? []);
  const [afterImages, setAfterImages] = useState<string[]>(story?.afterImages ?? []);

  const handleBeforeImagesChange = useCallback((imgs: string[]) => {
    setBeforeImages(imgs);
  }, []);

  const handleAfterImagesChange = useCallback((imgs: string[]) => {
    setAfterImages(imgs);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const payload = {
      title: form.title,
      titleAr: form.titleAr,
      excerpt: form.excerpt || undefined,
      excerptAr: form.excerptAr || undefined,
      fullStory: form.fullStory || undefined,
      fullStoryAr: form.fullStoryAr || undefined,
      patientName: form.patientName || undefined,
      isAnonymous: form.isAnonymous,
      patientQuote: form.patientQuote || undefined,
      patientQuoteAr: form.patientQuoteAr || undefined,
      categoryId: form.categoryId || undefined,
      beforeImages,
      afterImages,
      productSlugs: form.productSlugs
        ? form.productSlugs
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      status: form.status as "draft" | "published" | "archived",
      consentGiven: form.consentGiven,
      sortOrder: form.sortOrder,
    };

    startTransition(async () => {
      try {
        const url = isEdit
          ? `/api/success-stories/${story!.id}`
          : "/api/success-stories";
        const method = isEdit ? "PATCH" : "POST";

        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? "فشل الحفظ");
        }

        router.push("/admin/success-stories");
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Bilingual Titles */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-700 border-b border-slate-100 pb-3">
          العنوان
        </h2>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            العنوان (عربي) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.titleAr}
            onChange={(e) => set("titleAr", e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30"
            placeholder="مثال: تعافٍ سريع بعد عملية شفط الدهون"
          />
        </div>
        <div dir="ltr">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Title (English) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30"
            placeholder="E.g., Quick recovery after liposuction"
          />
        </div>
      </div>

      {/* Excerpts */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-700 border-b border-slate-100 pb-3">
          المقتطف (الوصف المختصر)
        </h2>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            المقتطف (عربي)
          </label>
          <textarea
            rows={2}
            value={form.excerptAr}
            onChange={(e) => set("excerptAr", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30 resize-none"
            placeholder="وصف مختصر يظهر في بطاقة القصة..."
          />
        </div>
        <div dir="ltr">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Excerpt (English)
          </label>
          <textarea
            rows={2}
            value={form.excerpt}
            onChange={(e) => set("excerpt", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30 resize-none"
          />
        </div>
      </div>

      {/* Full Story */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-700 border-b border-slate-100 pb-3">
          القصة الكاملة
        </h2>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            القصة (عربي)
          </label>
          <textarea
            rows={5}
            value={form.fullStoryAr}
            onChange={(e) => set("fullStoryAr", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30 resize-none"
            placeholder="اكتب القصة الكاملة للمريض هنا..."
          />
        </div>
        <div dir="ltr">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Full Story (English)
          </label>
          <textarea
            rows={5}
            value={form.fullStory}
            onChange={(e) => set("fullStory", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30 resize-none"
          />
        </div>
      </div>

      {/* Patient Quote */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-700 border-b border-slate-100 pb-3">
          اقتباس المريض
        </h2>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            الاقتباس (عربي)
          </label>
          <textarea
            rows={2}
            value={form.patientQuoteAr}
            onChange={(e) => set("patientQuoteAr", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30 resize-none"
            placeholder="اقتباس مباشر من المريض..."
          />
        </div>
        <div dir="ltr">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Patient Quote (English)
          </label>
          <textarea
            rows={2}
            value={form.patientQuote}
            onChange={(e) => set("patientQuote", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30 resize-none"
          />
        </div>
      </div>

      {/* Before & After Images */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
        <h2 className="text-base font-semibold text-slate-700 border-b border-slate-100 pb-3">
          صور قبل وبعد
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CloudinaryUploadWidget
            images={beforeImages}
            onImagesChange={handleBeforeImagesChange}
            maxImages={6}
            folder="comfab/stories/before"
            label="صور قبل العلاج"
            helpText="صور المريض قبل استخدام المنتج"
          />
          <CloudinaryUploadWidget
            images={afterImages}
            onImagesChange={handleAfterImagesChange}
            maxImages={6}
            folder="comfab/stories/after"
            label="صور بعد العلاج"
            helpText="صور المريض بعد استخدام المنتج"
          />
        </div>
      </div>

      {/* Privacy & Patient Info */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-700 border-b border-slate-100 pb-3">
          خصوصية المريض
        </h2>

        {/* Anonymous toggle */}
        <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-slate-50 transition-colors">
          <div className="relative">
            <input
              type="checkbox"
              checked={form.isAnonymous}
              onChange={(e) => set("isAnonymous", e.target.checked)}
              className="sr-only"
            />
            <div
              className={`w-10 h-6 rounded-full transition-colors ${form.isAnonymous ? "gradient-primary" : "bg-slate-200"}`}
            >
              <div
                className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${form.isAnonymous ? "end-1" : "start-1"}`}
              />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700">نشر بشكل مجهول</p>
            <p className="text-xs text-slate-400">لن يُعرض اسم المريض الحقيقي للزوار</p>
          </div>
        </label>

        {!form.isAnonymous && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              اسم المريض
            </label>
            <input
              type="text"
              value={form.patientName}
              onChange={(e) => set("patientName", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30"
              placeholder="مثال: أحمد م."
            />
          </div>
        )}

        {/* Consent */}
        <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-slate-50 transition-colors">
          <input
            type="checkbox"
            checked={form.consentGiven}
            onChange={(e) => set("consentGiven", e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-[#32b0b0] focus:ring-[#32b0b0] cursor-pointer"
          />
          <div>
            <p className="text-sm font-medium text-slate-700">تأكيد موافقة المريض</p>
            <p className="text-xs text-slate-400">
              أؤكد أن المريض أعطى موافقته على نشر قصته
            </p>
          </div>
        </label>
      </div>

      {/* Category & Meta */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-700 border-b border-slate-100 pb-3">
          التصنيف والإعدادات
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              القسم
            </label>
            <select
              value={form.categoryId}
              onChange={(e) => set("categoryId", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] bg-white"
            >
              <option value="">— بدون قسم —</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nameAr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              الحالة
            </label>
            <select
              value={form.status}
              onChange={(e) => set("status", e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] bg-white"
            >
              <option value="draft">مسودة</option>
              <option value="published">منشور</option>
              <option value="archived">مؤرشف</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            المنتجات المستخدمة (slugs مفصولة بفاصلة)
          </label>
          <input
            type="text"
            value={form.productSlugs}
            onChange={(e) => set("productSlugs", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30"
            placeholder="مثال: burns-vest, compression-suit"
            dir="ltr"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            ترتيب العرض
          </label>
          <input
            type="number"
            value={form.sortOrder}
            onChange={(e) => set("sortOrder", parseInt(e.target.value) || 0)}
            className="w-32 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[#32b0b0] focus:ring-1 focus:ring-[#32b0b0]/30"
            min="0"
            dir="ltr"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/success-stories")}
          disabled={isPending}
        >
          إلغاء
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin me-2" />
          ) : (
            <Save className="h-4 w-4 me-2" />
          )}
          {isEdit ? "حفظ التغييرات" : "إضافة القصة"}
        </Button>
      </div>
    </form>
  );
}
