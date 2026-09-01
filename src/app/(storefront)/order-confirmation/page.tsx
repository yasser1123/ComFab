"use client";

import { useSearchParams } from "next/navigation";
import { Button } from "@/components/atoms/Button";
import Link from "next/link";
import {
  CheckCircle2,
  Package,
  Truck,
  Phone,
  Home,
  Copy,
  Check,
} from "lucide-react";
import { useState, Suspense } from "react";

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order") ?? "—";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <main className="min-h-screen">
      {/* Success Header */}
      <div className="relative overflow-hidden gradient-hero text-white py-16">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 50%, #32b0b0 0%, transparent 50%)",
          }}
        />
        <div className="relative container mx-auto px-4 text-center">
          <div className="w-20 h-20 rounded-full bg-green-400/20 flex items-center justify-center mx-auto mb-6 animate-bounce-slow">
            <CheckCircle2 className="h-12 w-12 text-green-400" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3">
            تم تأكيد طلبك بنجاح! 🎉
          </h1>
          <p className="text-white/70 max-w-lg mx-auto">
            شكراً لك! تم استلام طلبك وسنبدأ في معالجته فوراً.
            <br />
            ستتلقى تأكيداً عبر الهاتف قريباً.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Order Number Card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center shadow-sm">
            <p className="text-sm text-slate-400 mb-2">رقم الطلب</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-2xl font-extrabold gradient-text tracking-widest" dir="ltr">
                {orderNumber}
              </span>
              <button
                onClick={handleCopy}
                className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
                title="نسخ"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4 text-slate-400" />
                )}
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-3">
              احتفظ بهذا الرقم لتتبع طلبك
            </p>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm">
            <h2 className="font-bold text-lg mb-6">ماذا بعد؟</h2>

            <div className="space-y-6">
              {[
                {
                  icon: Package,
                  title: "تأكيد الطلب",
                  desc: "تم استلام طلبك وجاري مراجعته",
                  status: "done",
                },
                {
                  icon: Phone,
                  title: "التواصل معك",
                  desc: "سنتواصل معك لتأكيد التفاصيل والمقاسات",
                  status: "next",
                },
                {
                  icon: Truck,
                  title: "الشحن والتوصيل",
                  desc: "سيتم شحن طلبك وتوصيله إلى عنوانك",
                  status: "pending",
                },
              ].map((step, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        step.status === "done"
                          ? "bg-green-100 text-green-600"
                          : step.status === "next"
                          ? "gradient-primary text-white shadow-gradient"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      <step.icon className="h-5 w-5" />
                    </div>
                    {i < 2 && (
                      <div
                        className={`w-0.5 h-8 mt-2 ${
                          step.status === "done" ? "bg-green-200" : "bg-slate-100"
                        }`}
                      />
                    )}
                  </div>
                  <div className="pt-1.5">
                    <h3 className="font-semibold text-sm">{step.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button size="lg" className="flex-1 gap-2" asChild>
              <Link href="/products">
                متابعة التسوق
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="flex-1 gap-2"
              asChild
            >
              <Link href="/">
                <Home className="h-4 w-4" />
                العودة للرئيسية
              </Link>
            </Button>
          </div>

          {/* Contact */}
          <div className="text-center p-6 rounded-2xl gradient-section border border-[#32b0b0]/10">
            <p className="text-sm text-slate-500 mb-2">
              هل تحتاج مساعدة؟ تواصل معنا
            </p>
            <a
              href="tel:+201000000000"
              className="text-lg font-bold gradient-text hover:opacity-80 transition-opacity"
              dir="ltr"
            >
              +20 100 000 0000
            </a>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes bounceSlow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounceSlow 2s ease-in-out infinite;
        }
      `}</style>
    </main>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full gradient-section flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Package className="h-8 w-8 text-[#32b0b0]/40" />
            </div>
            <p className="text-slate-400">جاري تحميل بيانات الطلب...</p>
          </div>
        </main>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
