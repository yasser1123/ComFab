"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { EmptyState } from "@/components/atoms/EmptyState";
import { Badge } from "@/components/atoms/Badge";
import {
  Package,
  Plus,
  Search,
  Loader2,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Filter,
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  nameAr: string;
  slug: string;
  shortDescription: string | null;
  basePrice: string;
  sku: string;
  images: string[];
  isActive: boolean;
  sizingCustomizable: boolean;
  createdAt: string;
  categoryId: string;
  categoryName: string | null;
  categoryNameAr: string | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 15,
    total: 0,
    pages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchProducts = useCallback(async (page = 1, searchQuery = "") => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "15",
      });
      if (searchQuery) params.set("search", searchQuery);

      const res = await fetch(`/api/admin/products?${params}`);
      const data = await res.json();
      setProducts(data.data || []);
      setPagination(data.pagination || { page: 1, limit: 15, total: 0, pages: 0 });
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(1, search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, fetchProducts]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
      }
    } catch (err) {
      console.error("Failed to delete product:", err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    setTogglingId(id);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: !currentActive }),
      });

      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === id ? { ...p, isActive: !currentActive } : p
          )
        );
      }
    } catch (err) {
      console.error("Failed to toggle product status:", err);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Heading level={3}>Product Management</Heading>
          <p className="text-[var(--outline)] text-sm mt-1 uppercase tracking-widest font-bold">
            {pagination.total} total products
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-[var(--surface-container-lowest)] rounded-2xl border border-[var(--outline-variant)]/10 p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--outline)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[var(--outline-variant)]/20 bg-white text-sm focus:outline-none focus:border-[var(--secondary)] focus:ring-1 focus:ring-[var(--secondary)]/30 transition-colors text-[var(--on-surface)] placeholder:text-slate-400"
            />
          </div>
          <div className="flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--primary)]/5 text-[var(--primary)]">
            <Filter className="h-4 w-4" />
            <span className="text-xs font-bold">{pagination.total}</span>
          </div>
        </div>
      </div>

      {/* Products Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-10 w-10 animate-spin text-[var(--primary)]" />
            <p className="text-sm text-[var(--outline)] font-medium">Loading products...</p>
          </div>
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products found"
          description={
            search
              ? `No products match "${search}". Try a different search term.`
              : "Get started by adding your first product to the catalog."
          }
          actionLabel={!search ? "Add First Product" : undefined}
          actionHref={!search ? "/admin/products/new" : undefined}
        />
      ) : (
        <div className="bg-[var(--surface-container-lowest)] rounded-3xl overflow-hidden shadow-sm border border-[var(--outline-variant)]/5">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--surface-container-low)]/50">
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-[var(--outline)]">
                    Product
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-[var(--outline)]">
                    Category
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-[var(--outline)]">
                    SKU
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-[var(--outline)] text-right">
                    Price
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-[var(--outline)] text-center">
                    Status
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-[var(--outline)]">
                    Created
                  </th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-[var(--outline)] text-center">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--outline-variant)]/5">
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-[var(--surface-container-low)] transition-colors group"
                  >
                    {/* Product name & image */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[var(--surface-container-high)] overflow-hidden shrink-0">
                          {product.images && product.images.length > 0 ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="h-5 w-5 text-[var(--outline)]" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--on-surface)] truncate max-w-[200px]">
                            {product.name}
                          </p>
                          <p className="text-[10px] text-[var(--outline)] truncate max-w-[200px]" dir="rtl">
                            {product.nameAr}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium text-[var(--on-surface-variant)] bg-[var(--surface-container-high)]/50 px-2.5 py-1 rounded-full">
                        {product.categoryName || "—"}
                      </span>
                    </td>

                    {/* SKU */}
                    <td className="px-6 py-4">
                      <code className="text-xs text-[var(--outline)] bg-[var(--surface-container-low)] px-2 py-0.5 rounded font-mono">
                        {product.sku}
                      </code>
                    </td>

                    {/* Price */}
                    <td className="px-6 py-4 text-right">
                      <span className="text-sm font-bold text-[var(--on-surface)]">
                        {parseFloat(product.basePrice).toLocaleString("en-US")}
                      </span>
                      <span className="text-[10px] text-[var(--outline)] ml-1">EGP</span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 text-center">
                      <Badge variant={product.isActive ? "active" : "default"} size="sm">
                        {product.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>

                    {/* Created date */}
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium text-[var(--outline)]">
                        {new Date(product.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-1">
                        {/* Toggle active */}
                        <button
                          onClick={() => handleToggleActive(product.id, product.isActive)}
                          disabled={togglingId === product.id}
                          className="w-8 h-8 rounded-lg hover:bg-[var(--primary)]/10 flex items-center justify-center text-[var(--outline)] hover:text-[var(--primary)] transition-colors disabled:opacity-50"
                          title={product.isActive ? "Deactivate" : "Activate"}
                        >
                          {togglingId === product.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : product.isActive ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>

                        {/* Edit — links to edit page */}
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="w-8 h-8 rounded-lg hover:bg-[var(--secondary)]/10 flex items-center justify-center text-[var(--outline)] hover:text-[var(--secondary)] transition-colors"
                          title="Edit product"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          disabled={deletingId === product.id}
                          className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-[var(--outline)] hover:text-red-500 transition-colors disabled:opacity-50"
                          title="Delete product"
                        >
                          {deletingId === product.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-[var(--outline-variant)]/10">
              <p className="text-xs text-[var(--outline)] font-medium">
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
                {pagination.total}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchProducts(pagination.page - 1, search)}
                  disabled={pagination.page === 1}
                  className="w-8 h-8 rounded-lg border border-[var(--outline-variant)]/20 flex items-center justify-center hover:bg-[var(--surface-container-low)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4 text-[var(--on-surface)]" />
                </button>
                {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => fetchProducts(page, search)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
                        pagination.page === page
                          ? "gradient-primary text-white shadow-primary-cta"
                          : "hover:bg-[var(--surface-container-low)] text-[var(--on-surface)]"
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  onClick={() => fetchProducts(pagination.page + 1, search)}
                  disabled={pagination.page === pagination.pages}
                  className="w-8 h-8 rounded-lg border border-[var(--outline-variant)]/20 flex items-center justify-center hover:bg-[var(--surface-container-low)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-4 w-4 text-[var(--on-surface)]" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
