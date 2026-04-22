"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Loader2, Save, User, Mail, Phone, CalendarDays } from "lucide-react";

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
      <div className="flex bg-white rounded-[2rem] border border-[var(--outline-variant)]/10 shadow-sm items-center justify-center p-20 min-h-[400px]">
        <div className="w-10 h-10 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Heading level={2} className="mb-2">الملف الشخصي</Heading>
        <p className="text-sm font-medium text-[var(--on-surface-variant)] uppercase tracking-widest">
          إدارة معلوماتك الشخصية
        </p>
      </div>

      <div className="glass-card rounded-[2rem] p-6 md:p-10 shadow-sm">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Email (read-only) */}
          <div>
            <label className="block text-sm font-bold mb-2 text-[var(--on-surface-variant)]">
              <Mail className="h-4 w-4 inline me-1.5" />
              البريد الإلكتروني
            </label>
            <input
              type="email"
              value={profile?.email || ""}
              disabled
              className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/10 bg-[var(--surface-container-low)] text-sm text-[var(--outline)] font-medium cursor-not-allowed"
              dir="ltr"
            />
            <p className="text-xs font-semibold text-[var(--error)] opacity-70 mt-2">
              لا يمكن تغيير البريد الإلكتروني
            </p>
          </div>

          {/* Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold mb-2 text-[var(--on-surface)]">
                <User className="h-4 w-4 inline me-1.5 text-[var(--primary)]" />
                الاسم الأول <span className="text-[var(--error)]">*</span>
              </label>
              <input
                id="profile-first-name"
                type="text"
                value={form.firstName}
                onChange={(e) =>
                  setForm({ ...form, firstName: e.target.value })
                }
                className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white font-medium"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-2 text-[var(--on-surface)]">
                الاسم الأخير <span className="text-[var(--error)]">*</span>
              </label>
              <input
                id="profile-last-name"
                type="text"
                value={form.lastName}
                onChange={(e) =>
                  setForm({ ...form, lastName: e.target.value })
                }
                className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white font-medium"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-bold mb-2 text-[var(--on-surface)]">
              <Phone className="h-4 w-4 inline me-1.5 text-[var(--primary)]" />
              رقم الهاتف
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="01xxxxxxxxx"
              className="w-full px-5 py-3.5 rounded-xl border border-[var(--outline-variant)]/20 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition-all text-sm bg-white font-medium"
              dir="ltr"
            />
          </div>

          {/* Member Since */}
          {profile?.createdAt && (
            <div className="p-4 flex items-center gap-2 rounded-xl bg-[var(--surface-container-low)] text-xs font-bold text-[var(--on-surface-variant)] border border-[var(--outline-variant)]/10">
               <CalendarDays className="w-4 h-4 text-[var(--primary)]" />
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
              className={`p-4 rounded-xl text-sm font-bold text-center border ${
                message.includes("بنجاح")
                  ? "bg-green-50 border-green-200 text-green-700"
                  : "bg-[var(--error-container)]/30 border-[var(--error)]/20 text-[var(--error)]"
              }`}
            >
              {message}
            </div>
          )}

          {/* Submit */}
          <div className="pt-4 border-t border-[var(--outline-variant)]/10">
             <Button
               id="profile-save"
               type="submit"
               disabled={isSaving}
               className="gap-2 px-8"
               size="lg"
             >
               {isSaving ? (
                 <>
                   <Loader2 className="h-5 w-5 animate-spin" />
                   جاري الحفظ...
                 </>
               ) : (
                 <>
                   <Save className="h-5 w-5" />
                   حفظ التغييرات
                 </>
               )}
             </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
