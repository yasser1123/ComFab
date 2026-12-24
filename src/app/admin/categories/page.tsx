"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/atoms/Button";
import {
  Loader2,
  Tags,
  CheckCircle,
  Clock,
  XCircle,
  Package,
  Plus,
  Trash2,
} from "lucide-react";
import { CategoryFormModal } from "@/components/organisms/CategoryFormModal";

interface Category {
  id: string;
  name: string;
  nameAr: string;
  slug: string;
  status: string;
  sortOrder: number;
  imageUrl: string | null;
  productCount: number;
  createdAt: string;
}

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ElementType; bgColor: string }
> = {
  active: {
    label: "Active",
    color: "bg-green-50 text-green-600 border-green-200",
    bgColor: "bg-green-500",
    icon: CheckCircle,
  },
  under_development: {
    label: "Under Development",
    color: "bg-amber-50 text-amber-600 border-amber-200",
    bgColor: "bg-amber-500",
    icon: Clock,
  },
  inactive: {
    label: "Inactive",
    color: "bg-red-50 text-red-600 border-red-200",
    bgColor: "bg-red-500",
    icon: XCircle,
  },
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      setCategories(data.categories || []);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleStatusChange = async (
    categoryId: string,
    newStatus: string
  ) => {
    setUpdatingId(categoryId);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId, status: newStatus }),
      });
      if (res.ok) {
        setCategories((prev) =>
          prev.map((c) =>
            c.id === categoryId ? { ...c, status: newStatus } : c
          )
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (categoryId: string, name: string) => {
    if (
      !confirm(
        `Are you sure you want to delete "${name}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    setDeletingId(categoryId);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to delete category");
        return;
      }

      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    } catch (err) {
      console.error("Failed to delete category:", err);
      alert("Failed to delete category. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Category Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage product categories and their visibility status
          </p>
        </div>
        <Button
          variant="teal"
          onClick={() => setShowModal(true)}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-3 gap-4">
        {(
          ["active", "under_development", "inactive"] as const
        ).map((status) => {
          const conf = statusConfig[status];
          const count = categories.filter((c) => c.status === status).length;
          const Icon = conf.icon;
          return (
            <div
              key={status}
              className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className={`w-8 h-8 rounded-lg ${conf.bgColor} flex items-center justify-center`}
                >
                  <Icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-2xl font-bold text-slate-800">
                  {count}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">{conf.label}</p>
            </div>
          );
        })}
      </div>

      {/* Categories List */}
      {categories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <Tags className="h-12 w-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500">No categories found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="text-left px-6 py-4">Category</th>
                  <th className="text-left px-6 py-4">Slug</th>
                  <th className="text-center px-6 py-4">Products</th>
                  <th className="text-left px-6 py-4">Status</th>
                  <th className="text-center px-6 py-4">Order</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {categories.map((cat) => {
                  const conf = statusConfig[cat.status] || statusConfig.active;
                  const StatusIcon = conf.icon;

                  return (
                    <tr
                      key={cat.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {cat.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={cat.imageUrl}
                              alt={cat.nameAr}
                              className="w-10 h-10 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                              <Tags className="h-4 w-4 text-slate-400" />
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-slate-700">
                              {cat.nameAr}
                            </p>
                            <p className="text-xs text-slate-400">{cat.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <code className="text-xs text-slate-500 bg-slate-50 px-2 py-0.5 rounded">
                          {cat.slug}
                        </code>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 text-xs font-semibold text-slate-600">
                          <Package className="h-3 w-3" />
                          {cat.productCount}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${conf.color}`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {conf.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm text-slate-500">
                          {cat.sortOrder}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1">
                          {(
                            [
                              "active",
                              "under_development",
                              "inactive",
                            ] as const
                          ).map((s) => {
                            const sc = statusConfig[s];
                            const ScIcon = sc.icon;
                            const isCurrent = cat.status === s;

                            return (
                              <Button
                                key={s}
                                variant={isCurrent ? "default" : "ghost"}
                                size="sm"
                                className={`h-7 text-[10px] gap-1 ${
                                  isCurrent ? "" : "text-slate-400"
                                }`}
                                disabled={
                                  isCurrent || updatingId === cat.id
                                }
                                onClick={() =>
                                  handleStatusChange(cat.id, s)
                                }
                              >
                                {updatingId === cat.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <ScIcon className="h-3 w-3" />
                                )}
                                {s === "under_development"
                                  ? "Dev"
                                  : sc.label}
                              </Button>
                            );
                          })}
                          {/* Delete button */}
                          <button
                            onClick={() => handleDelete(cat.id, cat.name)}
                            disabled={deletingId === cat.id}
                            className="w-7 h-7 rounded-lg hover:bg-red-50 flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors disabled:opacity-50 ms-1"
                            title="Delete category"
                          >
                            {deletingId === cat.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      <CategoryFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={fetchCategories}
        categories={categories}
      />
    </div>
  );
}
