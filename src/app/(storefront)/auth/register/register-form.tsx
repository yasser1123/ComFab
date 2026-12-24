"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { returnPath } from "@/lib/return-path";
import { registerSchema } from "@/lib/validators";
import { Button } from "@/components/atoms/Button";
import {
  Mail, Lock, Eye, EyeOff, Loader2, ArrowLeft, User, Phone, UserPlus,
  Stethoscope, Upload, Award, Building, Calendar,
} from "lucide-react";

type AccountType = "customer" | "doctor";

/** `google`: whether sign-in with Google is set up on this server. */
export function RegisterForm({ google }: { google: boolean }) {
  const router = useRouter();
  const callbackUrl = useSearchParams().get("callbackUrl");
  const destination = returnPath(callbackUrl);
  const [accountType, setAccountType] = useState<AccountType>("customer");
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", password: "", confirmPassword: "",
  });
  const [doctorForm, setDoctorForm] = useState({
    medicalLicenseNumber: "", specialization: "", hospitalOrClinic: "", yearsOfExperience: "",
    medicalIdUrl: "", licenseDocumentUrl: "", additionalDocumentUrl: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (field: string, value: string) => {
    setForm((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: "" }));
    setServerError("");
  };

  const handleDoctorChange = (field: string, value: string) => {
    setDoctorForm((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    const result = registerSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        if (issue.path[0]) fieldErrors[issue.path[0] as string] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    // Doctor-specific validation
    if (accountType === "doctor") {
      const dErrors: Record<string, string> = {};
      if (!doctorForm.medicalLicenseNumber.trim()) dErrors.medicalLicenseNumber = "License number is required";
      if (!doctorForm.specialization.trim()) dErrors.specialization = "Specialization is required";
      if (!doctorForm.medicalIdUrl.trim()) dErrors.medicalIdUrl = "Medical ID document is required";
      if (Object.keys(dErrors).length > 0) { setErrors(dErrors); return; }
    }

    setIsLoading(true);
    try {
      // 1. Register
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error === "An account with this email already exists" ? "يوجد حساب مسجل بهذا البريد الإلكتروني بالفعل" : data.error || "فشل في إنشاء الحساب");
        setIsLoading(false);
        return;
      }

      // 2. Auto sign-in
      const signInRes = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
      if (signInRes?.error) { router.push("/auth/login"); return; }

      // 3. If doctor, submit application
      if (accountType === "doctor") {
        try {
          await fetch("/api/doctor/apply", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...doctorForm,
              yearsOfExperience: doctorForm.yearsOfExperience ? parseInt(doctorForm.yearsOfExperience) : undefined,
            }),
          });
        } catch { /* Application may fail but account is created */ }
        router.push("/account/doctor");
      } else {
        router.push(destination);
      }
      router.refresh();
    } catch {
      setServerError("حدث خطأ غير متوقع. حاول مرة أخرى.");
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => signIn("google", { callbackUrl: destination });

  const inputCls = (field: string) =>
    `w-full ps-10 pe-4 py-3 rounded-xl border text-sm ${errors[field] ? "border-red-300" : "border-slate-200 focus:border-[#32b0b0]"} focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all`;

  return (
    <main className="min-h-screen bg-slate-50/50">
      <div className="gradient-hero text-white py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <Link href="/" className="text-white/60 hover:text-white transition-colors"><ArrowLeft className="h-5 w-5 rotate-180 rtl:rotate-0" /></Link>
            <h1 className="text-2xl font-extrabold">إنشاء حساب جديد</h1>
          </div>
          <p className="text-white/60 text-sm">أنشئ حسابك لمتابعة طلباتك وحفظ عناوين الشحن</p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-6">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-lg">
            {/* Account Type Toggle */}
            <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
              <button onClick={() => setAccountType("customer")} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${accountType === "customer" ? "bg-white shadow-sm text-slate-800" : "text-slate-400 hover:text-slate-600"}`}>
                <UserPlus className="h-4 w-4" />Customer
              </button>
              <button onClick={() => setAccountType("doctor")} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${accountType === "doctor" ? "bg-white shadow-sm text-[#32b0b0]" : "text-slate-400 hover:text-slate-600"}`}>
                <Stethoscope className="h-4 w-4" />Doctor
              </button>
            </div>

            {accountType === "doctor" && (
              <div className="mb-5 p-3 rounded-xl bg-[#32b0b0]/5 border border-[#32b0b0]/20 text-xs text-[#32b0b0]">
                <strong>Doctor accounts</strong> require verification. You&#39;ll need to upload your medical credentials for review.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-2">الاسم الأول <span className="text-red-400">*</span></label>
                  <div className="relative"><User className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><input id="register-first-name" type="text" value={form.firstName} onChange={(e) => handleChange("firstName", e.target.value)} placeholder="محمد" className={inputCls("firstName")} /></div>
                  {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">الاسم الأخير <span className="text-red-400">*</span></label>
                  <input id="register-last-name" type="text" value={form.lastName} onChange={(e) => handleChange("lastName", e.target.value)} placeholder="أحمد" className={`w-full px-4 py-3 rounded-xl border text-sm ${errors.lastName ? "border-red-300" : "border-slate-200 focus:border-[#32b0b0]"} focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all`} />
                  {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold mb-2">البريد الإلكتروني <span className="text-red-400">*</span></label>
                <div className="relative"><Mail className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><input id="register-email" type="email" value={form.email} onChange={(e) => handleChange("email", e.target.value)} placeholder="example@email.com" className={inputCls("email")} dir="ltr" autoComplete="email" /></div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold mb-2">رقم الهاتف <span className="text-slate-300">(اختياري)</span></label>
                <div className="relative"><Phone className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><input id="register-phone" type="tel" value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} placeholder="01xxxxxxxxx" className="w-full ps-10 pe-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm" dir="ltr" /></div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold mb-2">كلمة المرور <span className="text-red-400">*</span></label>
                <div className="relative">
                  <Lock className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input id="register-password" type={showPassword ? "text" : "password"} value={form.password} onChange={(e) => handleChange("password", e.target.value)} placeholder="8 أحرف على الأقل" className={`w-full ps-10 pe-11 py-3 rounded-xl border text-sm ${errors.password ? "border-red-300" : "border-slate-200 focus:border-[#32b0b0]"} focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all`} dir="ltr" autoComplete="new-password" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold mb-2">تأكيد كلمة المرور <span className="text-red-400">*</span></label>
                <div className="relative">
                  <Lock className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input id="register-confirm-password" type={showConfirm ? "text" : "password"} value={form.confirmPassword} onChange={(e) => handleChange("confirmPassword", e.target.value)} placeholder="أعد كتابة كلمة المرور" className={`w-full ps-10 pe-11 py-3 rounded-xl border text-sm ${errors.confirmPassword ? "border-red-300" : "border-slate-200 focus:border-[#32b0b0]"} focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all`} dir="ltr" autoComplete="new-password" />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>

              {/* Doctor Fields */}
              {accountType === "doctor" && (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <p className="text-xs font-bold text-[#32b0b0] uppercase tracking-wider">Doctor Credentials</p>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Medical License # <span className="text-red-400">*</span></label>
                    <div className="relative"><Award className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><input value={doctorForm.medicalLicenseNumber} onChange={(e) => handleDoctorChange("medicalLicenseNumber", e.target.value)} placeholder="License number" className={inputCls("medicalLicenseNumber")} dir="ltr" /></div>
                    {errors.medicalLicenseNumber && <p className="text-red-500 text-xs mt-1">{errors.medicalLicenseNumber}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Specialization <span className="text-red-400">*</span></label>
                    <div className="relative"><Stethoscope className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><input value={doctorForm.specialization} onChange={(e) => handleDoctorChange("specialization", e.target.value)} placeholder="e.g. Plastic Surgery" className={inputCls("specialization")} /></div>
                    {errors.specialization && <p className="text-red-500 text-xs mt-1">{errors.specialization}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold mb-2">Hospital / Clinic</label>
                      <div className="relative"><Building className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><input value={doctorForm.hospitalOrClinic} onChange={(e) => handleDoctorChange("hospitalOrClinic", e.target.value)} placeholder="Optional" className="w-full ps-10 pe-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm" /></div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Years of Experience</label>
                      <div className="relative"><Calendar className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><input type="number" value={doctorForm.yearsOfExperience} onChange={(e) => handleDoctorChange("yearsOfExperience", e.target.value)} placeholder="0" min={0} className="w-full ps-10 pe-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm" /></div>
                    </div>
                  </div>

                  {/* Document URLs (Cloudinary handled on client — simplified to URL inputs for now) */}
                  <div>
                    <label className="block text-sm font-semibold mb-2">Medical Syndicate ID (image URL) <span className="text-red-400">*</span></label>
                    <div className="relative"><Upload className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><input value={doctorForm.medicalIdUrl} onChange={(e) => handleDoctorChange("medicalIdUrl", e.target.value)} placeholder="Upload your ID then paste URL here" className={inputCls("medicalIdUrl")} dir="ltr" /></div>
                    {errors.medicalIdUrl && <p className="text-red-500 text-xs mt-1">{errors.medicalIdUrl}</p>}
                    <p className="text-[10px] text-slate-400 mt-1">Upload to Cloudinary and paste the URL, or use the product image uploader.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Practice License (optional)</label>
                    <div className="relative"><Upload className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><input value={doctorForm.licenseDocumentUrl} onChange={(e) => handleDoctorChange("licenseDocumentUrl", e.target.value)} placeholder="Optional document URL" className="w-full ps-10 pe-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm" dir="ltr" /></div>
                  </div>
                </div>
              )}

              {/* Server Error */}
              {serverError && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm text-center">{serverError}</div>}

              {/* Submit */}
              <Button id="register-submit" type="submit" disabled={isLoading} className="w-full gap-2 py-6 text-base font-bold rounded-xl" size="lg">
                {isLoading ? <><Loader2 className="h-5 w-5 animate-spin" />جاري إنشاء الحساب...</> : accountType === "doctor" ? "إنشاء حساب طبيب" : "إنشاء الحساب"}
              </Button>
            </form>

            {google && (
              <>
                {/* Divider */}
                <div className="flex items-center gap-3 my-6"><div className="h-px flex-1 bg-slate-100" /><span className="text-xs text-slate-400 font-medium">أو</span><div className="h-px flex-1 bg-slate-100" /></div>

                {/* Google */}
                <Button id="register-google" variant="outline" className="w-full gap-3 py-6 rounded-xl font-semibold" size="lg" onClick={handleGoogleSignIn}>
                  <svg className="h-5 w-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                  التسجيل بحساب Google
                </Button>
              </>
            )}

            <p className="text-center text-sm text-slate-500 mt-6">لديك حساب بالفعل؟ <Link href="/auth/login" className="text-[#32b0b0] font-semibold hover:underline">تسجيل الدخول</Link></p>
          </div>
        </div>
      </div>
    </main>
  );
}
