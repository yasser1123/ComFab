"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft, UploadCloud } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface VideoFormProps {
  initialData?: Partial<{ id: string; title: string; titleAr: string; description: string | null; descriptionAr: string | null; videoUrl: string; thumbnailUrl: string | null; videoCategory: string; sortOrder: number; isPublished: boolean; viewCount: number; createdAt: Date; categoryId: string | null }>;
  isEdit?: boolean;
}

export function VideoForm({ initialData, isEdit }: VideoFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    titleAr: initialData?.titleAr || "",
    description: initialData?.description || "",
    descriptionAr: initialData?.descriptionAr || "",
    videoUrl: initialData?.videoUrl || "",
    thumbnailUrl: initialData?.thumbnailUrl || "",
    videoCategory: initialData?.videoCategory || "general",
    sortOrder: initialData?.sortOrder || 0,
    isPublished: initialData?.isPublished ?? false,
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : type === "number" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const url = isEdit
        ? `/api/admin/videos/${initialData!.id}`
        : "/api/admin/videos";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to save video");
      }

      router.push("/admin/videos");
      router.refresh();
    } catch (err) {
      const e = err as Error;
      setError(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="rounded-xl border border-slate-200"
          >
            <Link href="/admin/videos">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {isEdit ? "Edit Video" : "New Educational Video"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {isEdit
                ? "Update educational video details"
                : "Add a new educational video to the library"}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Main Info */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
              <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">
                Basic Info
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Video Title (EN) <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. How to wear your compression garment"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none text-sm transition-all"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Video Title (AR) <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    name="titleAr"
                    value={formData.titleAr}
                    onChange={handleChange}
                    placeholder="عنوان الفيديو بالعربية"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none text-sm transition-all text-right"
                    dir="rtl"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Description (EN)
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Brief description of the video content..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none text-sm transition-all resize-y"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Description (AR)
                  </label>
                  <textarea
                    name="descriptionAr"
                    value={formData.descriptionAr}
                    onChange={handleChange}
                    rows={4}
                    placeholder="وصف محتوى الفيديو..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none text-sm transition-all resize-y text-right"
                    dir="rtl"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Media & Settings */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
              <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">
                Media & Links
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Video URL (YouTube) <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="url"
                    name="videoUrl"
                    value={formData.videoUrl}
                    onChange={handleChange}
                    placeholder="https://youtube.com/watch?v=..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none text-sm transition-all"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Thumbnail URL
                  </label>
                  <input
                    type="url"
                    name="thumbnailUrl"
                    value={formData.thumbnailUrl}
                    onChange={handleChange}
                    placeholder="https://..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none text-sm transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
              <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">
                Settings
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Category
                  </label>
                  <select
                    name="videoCategory"
                    value={formData.videoCategory}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none text-sm transition-all"
                  >
                    <option value="general">General</option>
                    <option value="care">Garment Care</option>
                    <option value="usage">How to Use/Wear</option>
                    <option value="medical">Medical Advice</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    name="sortOrder"
                    value={formData.sortOrder}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#32b0b0] outline-none text-sm"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <div className="relative flex items-start">
                    <div className="flex h-6 items-center">
                      <input
                        type="checkbox"
                        id="isPublished"
                        name="isPublished"
                        checked={formData.isPublished}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border-slate-300 text-[#32b0b0] focus:ring-[#32b0b0]"
                      />
                    </div>
                    <div className="ml-3 text-sm leading-6">
                      <label
                        htmlFor="isPublished"
                        className="font-medium text-slate-800"
                      >
                        Publish Video
                      </label>
                      <p className="text-slate-500">
                        Make this video publicly visible on the site
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-4 pt-6 mt-6 border-t border-slate-200">
          <Button
            type="button"
            variant="ghost"
            asChild
            className="text-slate-500"
          >
            <Link href="/admin/videos">Cancel</Link>
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-[#32b0b0] hover:bg-[#2a9090] text-white min-w-[140px]"
          >
            {isSubmitting ? (
              <Loader2 className="h-5 w-5 animate-spin mx-auto" />
            ) : isEdit ? (
              "Update Video"
            ) : (
              "Create Video"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
