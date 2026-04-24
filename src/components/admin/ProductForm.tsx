"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/Button";
import {
  Save,
  Loader2,
  Plus,
  X,
  Package,
  Tag,
  DollarSign,
  FileText,
  Image as ImageIcon,
  Settings,
} from "lucide-react";

type Category = { id: string; nameAr: string; name: string };

type SizeInput = {
  sizeLabel: string;
  sizeType: "standard" | "custom";
  priceModifier: string;
  stockQuantity: number;
  sku: string;
};

type ProductData = {
  id?: string;
  name?: string | null;
  nameAr?: string | null;
  slug?: string | null;
  categoryId?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  shortDescription?: string | null;
  shortDescriptionAr?: string | null;
  basePrice?: string | null;
  sku?: string | null;
  images?: string[] | null;
  isActive?: boolean | null;
  sizingCustomizable?: boolean | null;
};

interface Props {
  categories: Category[];
  product?: ProductData;
}

export function ProductForm({ categories, product }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const isEdit = !!product?.id;

  const [form, setForm] = useState({
    name: product?.name ?? "",
    nameAr: product?.nameAr ?? "",
    slug: product?.slug ?? "",
    categoryId: product?.categoryId ?? "",
    description: product?.description ?? "",
    descriptionAr: product?.descriptionAr ?? "",
    shortDescription: product?.shortDescription ?? "",
    shortDescriptionAr: product?.shortDescriptionAr ?? "",
    basePrice: product?.basePrice ?? "",
    sku: product?.sku ?? "",
    images: product?.images?.join(", ") ?? "",
    isActive: product?.isActive ?? true,
    sizingCustomizable: product?.sizingCustomizable ?? false,
  });

  const [sizes, setSizes] = useState<SizeInput[]>([]);
  const [tags, setTags] = useState<string>("");

  function set(field: string, value: string | boolean | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  /** Auto-generate slug from name */
  function handleNameChange(value: string) {
    set("name", value);
    if (!isEdit) {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
      set("slug", slug);
    }
  }

  function addSize() {
    setSizes((prev) => [
      ...prev,
      {
        sizeLabel: "",
        sizeType: "standard" as const,
        priceModifier: "0",
        stockQuantity: 0,
        sku: "",
      },
    ]);
  }

  function updateSize(index: number, field: keyof SizeInput, value: string | number) {
    setSizes((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
  }

  function removeSize(index: number) {
    setSizes((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const imageUrls = form.images
      ? form.images
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const tagList = tags
      ? tags
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const payload = {
      name: form.name,
      nameAr: form.nameAr,
      slug: form.slug,
      categoryId: form.categoryId,
      description: form.description || undefined,
      descriptionAr: form.descriptionAr || undefined,
      shortDescription: form.shortDescription || undefined,
      shortDescriptionAr: form.shortDescriptionAr || undefined,
      basePrice: form.basePrice,
      sku: form.sku,
      images: imageUrls,
      isActive: form.isActive,
      sizingCustomizable: form.sizingCustomizable,
      ...(sizes.length > 0 && { sizes }),
      ...(tagList.length > 0 && { tags: tagList }),
    };

    startTransition(async () => {
      try {
        const url = "/api/admin/products";
        const method = isEdit ? "PUT" : "POST";
        const body = isEdit ? { id: product!.id, ...payload } : payload;

        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(
            data.error?.fieldErrors
              ? Object.values(data.error.fieldErrors).flat().join(", ")
              : data.error ?? "Failed to save product"
          );
        }

        router.push("/admin/products");
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "An unexpected error occurred");
      }
    });
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--secondary)] focus:ring-1 focus:ring-[var(--secondary)]/30 bg-white text-[var(--on-surface)] placeholder:text-slate-400 transition-colors";
  const labelClass = "block text-sm font-semibold text-[var(--on-surface)] mb-1.5";
  const sectionClass =
    "bg-[var(--surface-container-lowest)] rounded-2xl border border-[var(--outline-variant)]/10 shadow-sm p-6 space-y-4";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <X className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* ── Product Names ────────────────────────────────────── */}
      <div className={sectionClass}>
        <div className="flex items-center gap-2 border-b border-[var(--outline-variant)]/10 pb-3">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <Package className="h-4 w-4 text-white" />
          </div>
          <h2 className="text-base font-bold text-[var(--on-surface)]">
            Product Identity
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              Name (English) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
              className={inputClass}
              placeholder="e.g., Compression Vest"
            />
          </div>
          <div>
            <label className={labelClass}>
              Name (Arabic) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.nameAr}
              onChange={(e) => set("nameAr", e.target.value)}
              required
              className={inputClass}
              placeholder="مثال: سترة ضغط"
              dir="rtl"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              Slug <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              required
              className={inputClass}
              placeholder="e.g., compression-vest"
            />
            <p className="text-[10px] text-[var(--outline)] mt-1">
              Auto-generated from name. URL-friendly identifier.
            </p>
          </div>
          <div>
            <label className={labelClass}>
              SKU <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.sku}
              onChange={(e) => set("sku", e.target.value)}
              required
              className={inputClass}
              placeholder="e.g., CMP-VEST-001"
            />
          </div>
        </div>
      </div>

      {/* ── Category & Pricing ───────────────────────────────── */}
      <div className={sectionClass}>
        <div className="flex items-center gap-2 border-b border-[var(--outline-variant)]/10 pb-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--secondary)] flex items-center justify-center">
            <DollarSign className="h-4 w-4 text-white" />
          </div>
          <h2 className="text-base font-bold text-[var(--on-surface)]">
            Category & Pricing
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={form.categoryId}
              onChange={(e) => set("categoryId", e.target.value)}
              required
              className={inputClass}
            >
              <option value="">— Select Category —</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} / {cat.nameAr}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>
              Base Price (EGP) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.basePrice}
              onChange={(e) => set("basePrice", e.target.value)}
              required
              className={inputClass}
              placeholder="e.g., 450.00"
            />
          </div>
        </div>
      </div>

      {/* ── Descriptions ─────────────────────────────────────── */}
      <div className={sectionClass}>
        <div className="flex items-center gap-2 border-b border-[var(--outline-variant)]/10 pb-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
            <FileText className="h-4 w-4 text-white" />
          </div>
          <h2 className="text-base font-bold text-[var(--on-surface)]">
            Descriptions
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Short Description (English)</label>
            <textarea
              rows={2}
              value={form.shortDescription}
              onChange={(e) => set("shortDescription", e.target.value)}
              className={`${inputClass} resize-none`}
              placeholder="Brief product summary..."
            />
          </div>
          <div>
            <label className={labelClass}>Short Description (Arabic)</label>
            <textarea
              rows={2}
              value={form.shortDescriptionAr}
              onChange={(e) => set("shortDescriptionAr", e.target.value)}
              className={`${inputClass} resize-none`}
              placeholder="وصف مختصر للمنتج..."
              dir="rtl"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Full Description (English)</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className={`${inputClass} resize-none`}
              placeholder="Detailed product description..."
            />
          </div>
          <div>
            <label className={labelClass}>Full Description (Arabic)</label>
            <textarea
              rows={4}
              value={form.descriptionAr}
              onChange={(e) => set("descriptionAr", e.target.value)}
              className={`${inputClass} resize-none`}
              placeholder="وصف تفصيلي للمنتج..."
              dir="rtl"
            />
          </div>
        </div>
      </div>

      {/* ── Images ────────────────────────────────────────────── */}
      <div className={sectionClass}>
        <div className="flex items-center gap-2 border-b border-[var(--outline-variant)]/10 pb-3">
          <div className="w-8 h-8 rounded-lg bg-pink-500 flex items-center justify-center">
            <ImageIcon className="h-4 w-4 text-white" />
          </div>
          <h2 className="text-base font-bold text-[var(--on-surface)]">
            Product Images
          </h2>
        </div>
        <div>
          <label className={labelClass}>Image URLs (comma-separated)</label>
          <textarea
            rows={2}
            value={form.images}
            onChange={(e) => set("images", e.target.value)}
            className={`${inputClass} resize-none`}
            placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
          />
          <p className="text-[10px] text-[var(--outline)] mt-1">
            Enter full image URLs separated by commas
          </p>
        </div>
      </div>

      {/* ── Sizes (only for new products) ─────────────────────── */}
      {!isEdit && (
        <div className={sectionClass}>
          <div className="flex items-center justify-between border-b border-[var(--outline-variant)]/10 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
                <Settings className="h-4 w-4 text-white" />
              </div>
              <h2 className="text-base font-bold text-[var(--on-surface)]">
                Product Sizes
              </h2>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addSize}>
              <Plus className="h-3 w-3" />
              Add Size
            </Button>
          </div>
          {sizes.length === 0 ? (
            <p className="text-sm text-[var(--outline)] text-center py-4">
              No sizes added yet. Click &quot;Add Size&quot; to create size variants.
            </p>
          ) : (
            <div className="space-y-3">
              {sizes.map((size, i) => (
                <div
                  key={i}
                  className="grid grid-cols-1 md:grid-cols-5 gap-3 p-4 rounded-xl bg-[var(--surface-container-low)]/50 border border-[var(--outline-variant)]/10 relative"
                >
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-[var(--outline)] mb-1">
                      Label
                    </label>
                    <input
                      type="text"
                      value={size.sizeLabel}
                      onChange={(e) => updateSize(i, "sizeLabel", e.target.value)}
                      className={inputClass}
                      placeholder="e.g., S / M / L"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-[var(--outline)] mb-1">
                      Type
                    </label>
                    <select
                      value={size.sizeType}
                      onChange={(e) => updateSize(i, "sizeType", e.target.value)}
                      className={inputClass}
                    >
                      <option value="standard">Standard</option>
                      <option value="custom">Custom</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-[var(--outline)] mb-1">
                      Price +/-
                    </label>
                    <input
                      type="text"
                      value={size.priceModifier}
                      onChange={(e) => updateSize(i, "priceModifier", e.target.value)}
                      className={inputClass}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-[var(--outline)] mb-1">
                      Stock Qty
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={size.stockQuantity}
                      onChange={(e) =>
                        updateSize(i, "stockQuantity", parseInt(e.target.value) || 0)
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-[var(--outline)] mb-1">
                      Size SKU
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={size.sku}
                        onChange={(e) => updateSize(i, "sku", e.target.value)}
                        className={inputClass}
                        placeholder="e.g., CMP-VEST-S"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => removeSize(i)}
                        className="shrink-0 w-9 h-9 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition-colors self-end"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tags ──────────────────────────────────────────────── */}
      {!isEdit && (
        <div className={sectionClass}>
          <div className="flex items-center gap-2 border-b border-[var(--outline-variant)]/10 pb-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
              <Tag className="h-4 w-4 text-white" />
            </div>
            <h2 className="text-base font-bold text-[var(--on-surface)]">
              Tags
            </h2>
          </div>
          <div>
            <label className={labelClass}>Tags (comma-separated)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className={inputClass}
              placeholder="e.g., compression, post-surgery, medical"
            />
          </div>
        </div>
      )}

      {/* ── Settings ──────────────────────────────────────────── */}
      <div className={sectionClass}>
        <div className="flex items-center gap-2 border-b border-[var(--outline-variant)]/10 pb-3">
          <div className="w-8 h-8 rounded-lg bg-slate-600 flex items-center justify-center">
            <Settings className="h-4 w-4 text-white" />
          </div>
          <h2 className="text-base font-bold text-[var(--on-surface)]">
            Settings
          </h2>
        </div>
        <div className="flex flex-col gap-3">
          {/* Active toggle */}
          <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-[var(--surface-container-low)] transition-colors">
            <div className="relative">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => set("isActive", e.target.checked)}
                className="sr-only"
              />
              <div
                className={`w-10 h-6 rounded-full transition-colors ${
                  form.isActive ? "gradient-primary" : "bg-slate-200"
                }`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${
                    form.isActive ? "right-1" : "left-1"
                  }`}
                />
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--on-surface)]">
                Active Product
              </p>
              <p className="text-[10px] text-[var(--outline)]">
                When active, the product will be visible on the storefront
              </p>
            </div>
          </label>

          {/* Sizing customizable */}
          <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-[var(--surface-container-low)] transition-colors">
            <div className="relative">
              <input
                type="checkbox"
                checked={form.sizingCustomizable}
                onChange={(e) => set("sizingCustomizable", e.target.checked)}
                className="sr-only"
              />
              <div
                className={`w-10 h-6 rounded-full transition-colors ${
                  form.sizingCustomizable ? "gradient-primary" : "bg-slate-200"
                }`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${
                    form.sizingCustomizable ? "right-1" : "left-1"
                  }`}
                />
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--on-surface)]">
                Custom Sizing Available
              </p>
              <p className="text-[10px] text-[var(--outline)]">
                Allow customers to submit custom measurements for this product
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* ── Actions ───────────────────────────────────────────── */}
      <div className="flex items-center justify-end gap-3 pt-2 pb-8">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/products")}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {isEdit ? "Save Changes" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
