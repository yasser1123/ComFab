"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { returnPath } from "@/lib/return-path";
import { loginSchema } from "@/lib/validators";
import { Button } from "@/components/atoms/Button";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";

/** `google`: whether sign-in with Google is set up on this server. */
export function LoginForm({ google }: { google: boolean }) {
  const router = useRouter();
  const callbackUrl = useSearchParams().get("callbackUrl");
  const destination = returnPath(callbackUrl);
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setServerError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    // Client-side validation with Zod
    const result = loginSchema.safeParse(form);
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
      const res = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (res?.error) {
        setServerError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
        setIsLoading(false);
        return;
      }

      router.push(destination);
      router.refresh();
    } catch {
      setServerError("حدث خطأ غير متوقع. حاول مرة أخرى.");
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    signIn("google", { callbackUrl: destination });
  };

  return (
    <main className="min-h-screen bg-mesh flex items-center justify-center p-6 md:p-12">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-[2.5rem] shadow-2xl shadow-[var(--primary)]/10 bg-[var(--surface-container-lowest)]">
        {/* Left Side: Brand Editorial */}
        <div className="relative hidden lg:flex flex-col justify-between p-16 overflow-hidden">
          <div className="absolute inset-0 bg-[var(--primary)] opacity-5" />
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-[var(--primary)]/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[var(--secondary)]/20 rounded-full blur-3xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)] flex items-center justify-center text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="font-headline font-bold text-2xl tracking-tight text-[var(--on-surface)]">ComFab</span>
            </div>
            <h1 className="font-headline text-5xl font-extrabold text-[var(--on-surface)] leading-[1.1] mb-8 tracking-tight">
              ملابس طبية<br />
              <span className="text-[var(--primary)]">بدقة سريرية.</span>
            </h1>
            <div className="space-y-6 max-w-md">
              <div className="flex items-start gap-4 p-4 rounded-2xl glass-panel border border-white/40">
                <ShieldCheck className="h-5 w-5 text-[var(--secondary)] mt-1 shrink-0" />
                <div>
                  <h3 className="font-headline font-bold text-[var(--on-surface)]">جودة طبية معتمدة</h3>
                  <p className="text-sm text-[var(--on-surface-variant)] leading-relaxed">أقمشة مستدامة المصدر مصممة لأفضل أداء وتعافي</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-2xl glass-panel border border-white/40">
                <Lock className="h-5 w-5 text-[var(--secondary)] mt-1 shrink-0" />
                <div>
                  <h3 className="font-headline font-bold text-[var(--on-surface)]">تسجيل آمن</h3>
                  <p className="text-sm text-[var(--on-surface-variant)] leading-relaxed">بياناتك محمية بأحدث تقنيات التشفير</p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-[var(--on-surface-variant)] text-sm font-medium">© {new Date().getFullYear()} ComFab. جودة سريرية، لمسة إنسانية.</p>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="p-8 md:p-16 lg:p-20 bg-[var(--surface-container-low)] flex flex-col justify-center">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2 mb-12">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-headline font-bold text-xl tracking-tight">ComFab</span>
          </div>

          <div className="mb-10">
            <h2 className="font-headline text-3xl font-extrabold text-[var(--on-surface)] mb-2">
              مرحباً بعودتك
            </h2>
            <p className="text-sm text-[var(--on-surface-variant)]">
              سجل دخولك لمتابعة طلباتك
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm">
            {/* Trust Badge */}
            <div className="flex items-center gap-2 justify-center mb-8">
              <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-slate-600">
                تسجيل دخول آمن
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  البريد الإلكتروني
                </label>
                <div className="relative">
                  <Mail className="absolute start-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="example@email.com"
                    className={`w-full ps-10 pe-4 py-3 rounded-xl border ${
                      errors.email
                        ? "border-red-300 focus:border-red-400 focus:ring-red-200"
                        : "border-slate-200 focus:border-[#32b0b0] focus:ring-[#32b0b0]/20"
                    } focus:ring-2 outline-none transition-all text-sm`}
                    dir="ltr"
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1.5">{errors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  كلمة المرور
                </label>
                <div className="relative">
                  <Lock className="absolute start-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    placeholder="••••••••"
                    className={`w-full ps-10 pe-11 py-3 rounded-xl border ${
                      errors.password
                        ? "border-red-300 focus:border-red-400 focus:ring-red-200"
                        : "border-slate-200 focus:border-[#32b0b0] focus:ring-[#32b0b0]/20"
                    } focus:ring-2 outline-none transition-all text-sm`}
                    dir="ltr"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4.5 w-4.5" />
                    ) : (
                      <Eye className="h-4.5 w-4.5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1.5">
                    {errors.password}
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
                id="login-submit"
                type="submit"
                disabled={isLoading}
                className="w-full gap-2 py-6 text-base font-bold rounded-xl"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    جاري تسجيل الدخول...
                  </>
                ) : (
                  "تسجيل الدخول"
                )}
              </Button>
            </form>

            {google && (
              <>
                {/* Divider */}
                <div className="flex items-center gap-3 my-6">
                  <div className="h-px flex-1 bg-slate-100" />
                  <span className="text-xs text-slate-400 font-medium">أو</span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>

                {/* Google Sign In */}
                <Button
                  id="login-google"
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
                  الدخول بحساب Google
                </Button>
              </>
            )}

            {/* Register Link */}
            <p className="text-center text-sm text-[var(--on-surface-variant)] mt-6">
              ليس لديك حساب؟{" "}
              <Link
                href={
                  callbackUrl
                    ? `/auth/register?callbackUrl=${encodeURIComponent(destination)}`
                    : "/auth/register"
                }
                className="text-[var(--secondary)] font-semibold hover:underline"
              >
                إنشاء حساب جديد
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
