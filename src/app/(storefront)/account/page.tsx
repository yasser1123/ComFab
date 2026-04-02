"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Save, User, Mail, Phone } from "lucide-react";

interface Profile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  createdAt: string;
}

export default function AccountPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/account/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.profile) {
          setProfile(data.profile);
          setForm({
            firstName: data.profile.firstName,
            lastName: data.profile.lastName,
            phone: data.profile.phone || "",
          });
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage("");

    try {
      const res = await fetch("/api/account/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        const data = await res.json();
        setProfile((prev) => (prev ? { ...prev, ...data.profile } : prev));
        setMessage("تم حفظ التغييرات بنجاح");
      } else {
        setMessage("فشل في حفظ التغييرات");
      }
    } catch {
      setMessage("حدث خطأ غير متوقع");
    } finally {
      setIsSaving(false);
    }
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
      <div>
        <h2 className="text-xl font-bold">الملف الشخصي</h2>
        <p className="text-sm text-slate-400 mt-1">
          إدارة معلوماتك الشخصية
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-sm">
        <form onSubmit={handleSave} className="space-y-5">
          {/* Email (read-only) */}
          <div>
            <label className="block text-sm font-semibold mb-2 text-slate-600">
              <Mail className="h-4 w-4 inline me-1.5" />
              البريد الإلكتروني
            </label>
            <input
              type="email"
              value={profile?.email || ""}
              disabled
              className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
              dir="ltr"
            />
            <p className="text-xs text-slate-400 mt-1">
              لا يمكن تغيير البريد الإلكتروني
            </p>
          </div>

          {/* Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">
                <User className="h-4 w-4 inline me-1.5" />
                الاسم الأول
              </label>
              <input
                id="profile-first-name"
                type="text"
                value={form.firstName}
                onChange={(e) =>
                  setForm({ ...form, firstName: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">
                الاسم الأخير
              </label>
              <input
                id="profile-last-name"
                type="text"
                value={form.lastName}
                onChange={(e) =>
                  setForm({ ...form, lastName: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              <Phone className="h-4 w-4 inline me-1.5" />
              رقم الهاتف
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="01xxxxxxxxx"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
              dir="ltr"
            />
          </div>

          {/* Member Since */}
          {profile?.createdAt && (
            <div className="p-3 rounded-xl bg-slate-50 text-xs text-slate-400">
              عضو منذ{" "}
              {new Date(profile.createdAt).toLocaleDateString("ar-EG", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          )}

          {/* Message */}
          {message && (
            <div
              className={`p-3 rounded-xl text-sm text-center ${
                message.includes("بنجاح")
                  ? "bg-green-50 border border-green-200 text-green-600"
                  : "bg-red-50 border border-red-200 text-red-600"
              }`}
            >
              {message}
            </div>
          )}

          {/* Submit */}
          <Button
            id="profile-save"
            type="submit"
            disabled={isSaving}
            className="gap-2"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                حفظ التغييرات
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
