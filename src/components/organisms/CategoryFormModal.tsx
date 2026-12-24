"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/atoms/Button";
import {
  X,
  Loader2,
  Tags,
  Globe,
  Hash,
  AlignLeft,
  FolderTree,
  Image as ImageIcon,
  ArrowUpDown,
  Sparkles,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  nameAr: string;
  slug: string;
}

interface CategoryFormData {
  name: string;
  nameAr: string;
  slug: string;
  description: string;
  descriptionAr: string;
  parentId: string;
  imageUrl: string;
  sortOrder: number;
  status: string;
}

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  categories: Category[];
}

const defaultForm: CategoryFormData = {
  name: "",
  nameAr: "",
  slug: "",
  description: "",
  descriptionAr: "",
  parentId: "",
  imageUrl: "",
  sortOrder: 0,
  status: "active",
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoryFormModal({
  isOpen,
  onClose,
  onSuccess,
  categories,
}: CategoryFormModalProps) {
  const [form, setForm] = useState<CategoryFormData>(defaultForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoSlug, setAutoSlug] = useState(true);

  // Reset form on open
  useEffect(() => {
    if (isOpen) {
      setForm(defaultForm);
      setError(null);
      setAutoSlug(true);
    }
  }, [isOpen]);

  // Auto-generate slug from English name
  useEffect(() => {
    if (autoSlug && form.name) {
      setForm((prev) => ({ ...prev, slug: slugify(prev.name) }));
    }
  }, [form.name, autoSlug]);

  const handleChange = useCallback(
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      const { name, value } = e.target;

      if (name === "slug") {
        setAutoSlug(false);
      }

      setForm((prev) => ({
        ...prev,
        [name]: name === "sortOrder" ? parseInt(value) || 0 : value,
      }));
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.nameAr.trim()) {
      setError("Name (English) and Name (Arabic) are required.");
      return;
    }

    if (!form.slug.trim()) {
      setError("Slug is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          nameAr: form.nameAr.trim(),
          slug: form.slug.trim(),
          description: form.description.trim() || null,
          descriptionAr: form.descriptionAr.trim() || null,
          parentId: form.parentId || null,
          imageUrl: form.imageUrl.trim() || null,
          sortOrder: form.sortOrder,
          status: form.status,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create category");
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-2xl mx-4 max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#32b0b0] to-[#2a9494] flex items-center justify-center shadow-sm">
              <Tags className="h-4 w-4 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Add New Category
              </h2>
              <p className="text-xs text-slate-400">
                Create a new product category
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="p-6 space-y-5">
            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 flex items-center gap-2">
                <X className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Name EN / AR */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#32b0b0]" />
                  Name (English) *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Compression Garments"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#32b0b0]" />
                  Name (Arabic) *
                </label>
                <input
                  name="nameAr"
                  value={form.nameAr}
                  onChange={handleChange}
                  placeholder="e.g. ملابس ضاغطة"
                  dir="rtl"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all"
                />
              </div>
            </div>

            {/* Slug */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                <Hash className="h-3.5 w-3.5 text-[#32b0b0]" />
                Slug *
                {autoSlug && (
                  <span className="flex items-center gap-0.5 text-[10px] text-[#32b0b0] font-medium bg-[#32b0b0]/10 px-1.5 py-0.5 rounded-full">
                    <Sparkles className="h-3 w-3" />
                    Auto
                  </span>
                )}
              </label>
              <input
                name="slug"
                value={form.slug}
                onChange={handleChange}
                placeholder="auto-generated-from-name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all bg-slate-50"
              />
            </div>

            {/* Description EN / AR */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                  <AlignLeft className="h-3.5 w-3.5 text-[#32b0b0]" />
                  Description (EN)
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Category description in English..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all resize-none"
                />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                  <AlignLeft className="h-3.5 w-3.5 text-[#32b0b0]" />
                  Description (AR)
                </label>
                <textarea
                  name="descriptionAr"
                  value={form.descriptionAr}
                  onChange={handleChange}
                  rows={3}
                  dir="rtl"
                  placeholder="وصف الفئة بالعربية..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all resize-none"
                />
              </div>
            </div>

            {/* Parent Category */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                <FolderTree className="h-3.5 w-3.5 text-[#32b0b0]" />
                Parent Category
              </label>
              <select
                name="parentId"
                value={form.parentId}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all bg-white"
              >
                <option value="">None (Top-level category)</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} — {cat.nameAr}
                  </option>
                ))}
              </select>
            </div>

            {/* Image URL + Sort Order + Status */}
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-1">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                  <ImageIcon className="h-3.5 w-3.5 text-[#32b0b0]" />
                  Image URL
                </label>
                <input
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                  <ArrowUpDown className="h-3.5 w-3.5 text-[#32b0b0]" />
                  Sort Order
                </label>
                <input
                  name="sortOrder"
                  type="number"
                  value={form.sortOrder}
                  onChange={handleChange}
                  min={0}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                  <Tags className="h-3.5 w-3.5 text-[#32b0b0]" />
                  Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all bg-white"
                >
                  <option value="active">Active</option>
                  <option value="under_development">Under Development</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isSubmitting}
              className="text-slate-500"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="teal"
              disabled={isSubmitting}
              className="min-w-[140px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating…
                </>
              ) : (
                <>
                  <Tags className="h-4 w-4" />
                  Create Category
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
