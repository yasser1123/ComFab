"use client";

import Link from "next/link";
import { Home, ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8f9fc] relative overflow-hidden">
      {/* Background orbs */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[#6c3fc2]/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-[#006a6a]/8 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 text-center px-6 max-w-lg mx-auto">
        {/* 404 Number */}
        <div className="relative mb-8">
          <span className="text-[160px] md:text-[200px] font-black leading-none tracking-tighter bg-gradient-to-br from-[#6c3fc2]/15 to-[#006a6a]/10 bg-clip-text text-transparent select-none">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-white shadow-ambient flex items-center justify-center">
              <Search className="h-8 w-8 text-[#6c3fc2]" />
            </div>
          </div>
        </div>

        {/* Text */}
        <h1 className="font-headline text-2xl md:text-3xl font-extrabold text-[#191c1e] mb-4">
          الصفحة غير موجودة
        </h1>
        <p className="text-[#4a4453] leading-relaxed mb-8 max-w-sm mx-auto">
          عذراً، لم نتمكن من العثور على الصفحة التي تبحث عنها. ربما تم نقلها أو
          حذفها.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6c3fc2] to-[#865add] text-white px-6 py-3 rounded-full font-bold text-sm shadow-xl shadow-[#6c3fc2]/20 hover:scale-[0.97] transition-transform"
          >
            <Home className="h-4 w-4" />
            الصفحة الرئيسية
          </Link>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 glass-card px-6 py-3 rounded-full font-bold text-sm text-[#6c3fc2] hover:bg-white/60 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 rotate-180 rtl:rotate-0" />
            العودة للخلف
          </button>
        </div>
      </div>
    </div>
  );
}
