"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/atoms/Button";
import {
  Loader2,
  Plus,
  MapPin,
  Trash2,
  Star,
  Pencil,
  X,
  Save,
} from "lucide-react";

interface Address {
  id: string;
  label: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  zip: string | null;
  country: string;
  isDefault: boolean;
}

const emptyForm = {
  label: "home",
  line1: "",
  line2: "",
  city: "",
  state: "",
  zip: "",
  country: "Egypt",
  isDefault: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const fetchAddresses = async () => {
    try {
      const res = await fetch("/api/account/addresses");
      const data = await res.json();
      setAddresses(data.addresses || []);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (address: Address) => {
    setForm({
      label: address.label,
      line1: address.line1,
      line2: address.line2 || "",
      city: address.city,
      state: address.state || "",
      zip: address.zip || "",
      country: address.country,
      isDefault: address.isDefault,
    });
    setEditingId(address.id);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const url = editingId
        ? `/api/account/addresses/${editingId}`
        : "/api/account/addresses";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        await fetchAddresses();
        setShowForm(false);
        setEditingId(null);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا العنوان؟")) return;

    await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
    await fetchAddresses();
  };

  const handleSetDefault = async (id: string) => {
    await fetch(`/api/account/addresses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    await fetchAddresses();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">عناوين الشحن</h2>
          <p className="text-sm text-slate-400 mt-1">
            إدارة عناوين الشحن المحفوظة
          </p>
        </div>
        <Button
          id="add-address-btn"
          onClick={openCreateForm}
          className="gap-2"
          size="sm"
        >
          <Plus className="h-4 w-4" />
          إضافة عنوان
        </Button>
      </div>

      {/* Address Form Modal */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold">
              {editingId ? "تعديل العنوان" : "عنوان جديد"}
            </h3>
            <button
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            {/* Label */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                نوع العنوان
              </label>
              <div className="flex gap-2">
                {["home", "work", "other"].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setForm({ ...form, label: lbl })}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${
                      form.label === lbl
                        ? "border-[#32b0b0] bg-[#32b0b0]/10 text-[#1e9090]"
                        : "border-slate-200 text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    {lbl === "home" ? "🏠 المنزل" : lbl === "work" ? "🏢 العمل" : "📍 آخر"}
                  </button>
                ))}
              </div>
            </div>

            {/* Address Lines */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                العنوان (سطر 1) <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.line1}
                onChange={(e) => setForm({ ...form, line1: e.target.value })}
                placeholder="الشارع، رقم المبنى"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                العنوان (سطر 2){" "}
                <span className="text-slate-300">(اختياري)</span>
              </label>
              <input
                type="text"
                value={form.line2}
                onChange={(e) => setForm({ ...form, line2: e.target.value })}
                placeholder="الشقة، الدور"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  المدينة <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="القاهرة"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">
                  المحافظة
                </label>
                <input
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="القاهرة"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                الرمز البريدي{" "}
                <span className="text-slate-300">(اختياري)</span>
              </label>
              <input
                type="text"
                value={form.zip}
                onChange={(e) => setForm({ ...form, zip: e.target.value })}
                placeholder="11511"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                dir="ltr"
              />
            </div>

            {/* Default Toggle */}
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) =>
                  setForm({ ...form, isDefault: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300 text-[#32b0b0] focus:ring-[#32b0b0]"
              />
              <span className="text-sm font-medium">
                تعيين كعنوان افتراضي
              </span>
            </label>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                disabled={isSaving}
                className="gap-2"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {editingId ? "حفظ التعديلات" : "إضافة العنوان"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                إلغاء
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Address List */}
      {addresses.length === 0 && !showForm ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4">
            <MapPin className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="font-bold text-lg mb-2">لا توجد عناوين محفوظة</h3>
          <p className="text-sm text-slate-400 mb-6">
            أضف عنوان شحن لتسهيل عملية الشراء
          </p>
          <Button onClick={openCreateForm} className="gap-2">
            <Plus className="h-4 w-4" />
            إضافة عنوان جديد
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition-all ${
                address.isDefault
                  ? "border-[#32b0b0]/30 ring-1 ring-[#32b0b0]/10"
                  : "border-slate-100"
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">
                    {address.label === "home"
                      ? "🏠"
                      : address.label === "work"
                      ? "🏢"
                      : "📍"}
                  </span>
                  <span className="font-semibold text-sm capitalize">
                    {address.label === "home"
                      ? "المنزل"
                      : address.label === "work"
                      ? "العمل"
                      : "آخر"}
                  </span>
                  {address.isDefault && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#32b0b0]/10 text-[#1e9090]">
                      افتراضي
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {!address.isDefault && (
                    <button
                      onClick={() => handleSetDefault(address.id)}
                      className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-400 hover:text-amber-500 transition-colors"
                      title="تعيين كافتراضي"
                    >
                      <Star className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    onClick={() => openEditForm(address)}
                    className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors"
                    title="تعديل"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(address.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                    title="حذف"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Address Details */}
              <div className="text-sm text-slate-600 space-y-0.5">
                <p>{address.line1}</p>
                {address.line2 && <p>{address.line2}</p>}
                <p>
                  {address.city}
                  {address.state && `، ${address.state}`}
                  {address.zip && ` ${address.zip}`}
                </p>
                <p className="text-slate-400">{address.country}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
