"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerSchema } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  User,
  Phone,
  UserPlus,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setServerError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    // Client-side validation
    const result = registerSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        if (issue.path[0]) {
          fieldErrors[issue.path[0] as string] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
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
        setServerError(
          data.error === "An account with this email already exists"
            ? "يوجد حساب مسجل بهذا البريد الإلكتروني بالفعل"
            : data.error || "فشل في إنشاء الحساب"
        );
        setIsLoading(false);
        return;
      }

      // 2. Auto sign-in after registration
      const signInRes = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (signInRes?.error) {
        // Account created but sign-in failed — redirect to login
        router.push("/auth/login");
        return;
      }

      router.push("/account");
      router.refresh();
    } catch {
      setServerError("حدث خطأ غير متوقع. حاول مرة أخرى.");
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    signIn("google", { callbackUrl: "/account" });
  };

  return (
    <main className="min-h-screen bg-slate-50/50">
      {/* Header */}
      <div className="gradient-hero text-white py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <Link
              href="/"
              className="text-white/60 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-5 w-5 rotate-180 rtl:rotate-0" />
            </Link>
            <h1 className="text-2xl font-extrabold">إنشاء حساب جديد</h1>
          </div>
          <p className="text-white/60 text-sm">
            أنشئ حسابك لمتابعة طلباتك وحفظ عناوين الشحن
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-6">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-lg">
            {/* Icon */}
            <div className="flex items-center gap-2 justify-center mb-8">
              <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
                <UserPlus className="h-5 w-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-slate-600">
                حساب جديد
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    الاسم الأول <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      id="register-first-name"
                      type="text"
                      value={form.firstName}
                      onChange={(e) =>
                        handleChange("firstName", e.target.value)
                      }
                      placeholder="محمد"
                      className={`w-full ps-9 pe-3 py-3 rounded-xl border text-sm ${
                        errors.firstName
                          ? "border-red-300"
                          : "border-slate-200 focus:border-[#32b0b0]"
                      } focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all`}
                    />
                  </div>
                  {errors.firstName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    الاسم الأخير <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="register-last-name"
                    type="text"
                    value={form.lastName}
                    onChange={(e) => handleChange("lastName", e.target.value)}
                    placeholder="أحمد"
                    className={`w-full px-4 py-3 rounded-xl border text-sm ${
                      errors.lastName
                        ? "border-red-300"
                        : "border-slate-200 focus:border-[#32b0b0]"
                    } focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all`}
                  />
                  {errors.lastName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  البريد الإلكتروني <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="register-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="example@email.com"
                    className={`w-full ps-10 pe-4 py-3 rounded-xl border text-sm ${
                      errors.email
                        ? "border-red-300"
                        : "border-slate-200 focus:border-[#32b0b0]"
                    } focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all`}
                    dir="ltr"
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  رقم الهاتف{" "}
                  <span className="text-slate-300">(اختياري)</span>
                </label>
                <div className="relative">
                  <Phone className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="register-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    placeholder="01xxxxxxxxx"
                    className="w-full ps-10 pe-4 py-3 rounded-xl border border-slate-200 focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all text-sm"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  كلمة المرور <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    placeholder="8 أحرف على الأقل"
                    className={`w-full ps-10 pe-11 py-3 rounded-xl border text-sm ${
                      errors.password
                        ? "border-red-300"
                        : "border-slate-200 focus:border-[#32b0b0]"
                    } focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all`}
                    dir="ltr"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  تأكيد كلمة المرور <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="register-confirm-password"
                    type={showConfirm ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={(e) =>
                      handleChange("confirmPassword", e.target.value)
                    }
                    placeholder="أعد كتابة كلمة المرور"
                    className={`w-full ps-10 pe-11 py-3 rounded-xl border text-sm ${
                      errors.confirmPassword
                        ? "border-red-300"
                        : "border-slate-200 focus:border-[#32b0b0]"
                    } focus:ring-2 focus:ring-[#32b0b0]/20 outline-none transition-all`}
                    dir="ltr"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirm ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Server Error */}
              {serverError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm text-center">
                  {serverError}
                </div>
              )}

              {/* Submit */}
              <Button
                id="register-submit"
                type="submit"
                disabled={isLoading}
                className="w-full gap-2 py-6 text-base font-bold rounded-xl"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    جاري إنشاء الحساب...
                  </>
                ) : (
                  "إنشاء الحساب"
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="h-px flex-1 bg-slate-100" />
              <span className="text-xs text-slate-400 font-medium">أو</span>
              <div className="h-px flex-1 bg-slate-100" />
            </div>

            {/* Google Sign In */}
            <Button
              id="register-google"
              variant="outline"
              className="w-full gap-3 py-6 rounded-xl font-semibold"
              size="lg"
              onClick={handleGoogleSignIn}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              التسجيل بحساب Google
            </Button>

            {/* Login Link */}
            <p className="text-center text-sm text-slate-500 mt-6">
              لديك حساب بالفعل؟{" "}
              <Link
                href="/auth/login"
                className="text-[#32b0b0] font-semibold hover:underline"
              >
                تسجيل الدخول
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
