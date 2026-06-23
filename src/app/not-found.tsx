"use client";

import Link from "next/link";
import { Home, ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/atoms/Button";

/**
 * 404 Not Found Page
 *
 * Clinical Ethereal styled 404 page with proper CSS variables
 * and animated gradient background. Fixes Issue #18.
 */
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface-container-low)] relative overflow-hidden">
      {/* Background orbs */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[var(--primary)]/8 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-[var(--secondary)]/8 rounded-full blur-[100px] pointer-events-none animate-pulse" />

      <div className="relative z-10 text-center px-6 max-w-lg mx-auto">
        {/* 404 Number */}
        <div className="relative mb-8">
          <span className="text-[160px] md:text-[200px] font-black leading-none tracking-tighter bg-gradient-to-br from-[var(--primary)]/15 to-[var(--secondary)]/10 bg-clip-text text-transparent select-none">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-[var(--surface-container-lowest)] shadow-ambient flex items-center justify-center">
              <Search className="h-8 w-8 text-[var(--primary)]" />
            </div>
          </div>
        </div>

        {/* Text */}
        <h1 className="font-headline text-2xl md:text-3xl font-extrabold text-[var(--on-surface)] mb-4">
          الصفحة غير موجودة
        </h1>
        <p className="text-[var(--on-surface-variant)] leading-relaxed mb-8 max-w-sm mx-auto">
          عذراً، لم نتمكن من العثور على الصفحة التي تبحث عنها. ربما تم نقلها أو
          حذفها.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild size="lg" className="gap-2">
            <Link href="/">
              <Home className="h-4 w-4" />
              الصفحة الرئيسية
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="lg"
            className="gap-2"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="h-4 w-4 rotate-180 rtl:rotate-0" />
            العودة للخلف
          </Button>
        </div>
      </div>
    </div>
  );
}
