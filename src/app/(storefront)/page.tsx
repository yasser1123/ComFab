import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, Truck, Headphones, Award, ChevronRight } from "lucide-react";
import { OrganizationJsonLd } from "@/components/storefront/JsonLd";

const categories = [
  { slug: "burns-garments", emoji: "🔥", status: "active" as const, accentColor: "text-[#6c3fc2]" },
  { slug: "cosmetic-surgery", emoji: "✨", status: "active" as const, accentColor: "text-[#006a6a]" },
  { slug: "liposuction", emoji: "💎", status: "active" as const, accentColor: "text-[#6c3fc2]" },
  { slug: "varicose-veins", emoji: "🦵", status: "active" as const, accentColor: "text-[#006a6a]" },
  { slug: "neck-holders", emoji: "🩹", status: "active" as const, accentColor: "text-[#6c3fc2]" },
  { slug: "hernia-belts", emoji: "🏋️", status: "coming_soon" as const, accentColor: "text-[#7b7484]" },
];

const trustSignals = [
  { icon: CheckCircle2, key: "trustSignal1", color: "text-[#006a6a]" },
  { icon: Truck, key: "trustSignal2", color: "text-[#6c3fc2]" },
  { icon: Headphones, key: "trustSignal3", color: "text-[#006a6a]" },
  { icon: Award, key: "trustSignal4", color: "text-[#6c3fc2]" },
];

export default function HomePage() {
  const t = useTranslations();

  return (
    <main className="min-h-screen bg-[#f8f9fc]">
      <OrganizationJsonLd />
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        {/* Background blurred orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-[#6c3fc2]/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-[#006a6a]/10 rounded-full blur-[100px]" />
        </div>

        <div className="relative z-10 container mx-auto px-4 md:px-8 lg:px-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left — Text Content */}
            <div className="space-y-8 order-2 md:order-1">
              <div className="inline-flex items-center gap-2 bg-[#006a6a]/10 px-4 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-[#006a6a] animate-pulse" />
                <span className="text-[#006a6a] text-xs font-bold tracking-widest uppercase">
                  {t("common.appName")} v2.0
                </span>
              </div>

              <h1 className="font-headline text-4xl md:text-5xl lg:text-7xl font-extrabold tracking-tighter leading-[0.9] text-[#191c1e]">
                {t("home.heroTitle").split(" ").slice(0, 2).join(" ")}{" "}
                <span className="text-[#6c3fc2] italic font-light">
                  {t("home.heroTitle").split(" ").slice(2).join(" ") || "الطبية"}
                </span>
              </h1>

              <p className="text-lg md:text-xl text-[#4a4453] max-w-xl leading-relaxed">
                {t("home.heroSubtitle")}
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/products"
                  className="bg-gradient-to-r from-[#6c3fc2] to-[#865add] text-white px-8 py-4 rounded-full font-bold text-base shadow-xl shadow-[#6c3fc2]/20 hover:scale-95 transition-transform inline-flex items-center gap-2"
                >
                  {t("home.shopNow")}
                  <ChevronRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/success-stories"
                  className="glass-card px-8 py-4 rounded-full font-bold text-base text-[#6c3fc2] hover:bg-white/60 transition-colors inline-block"
                >
                  {t("successStories.title")}
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-6 max-w-sm">
                {[
                  { value: "500+", label: "عميل راضٍ" },
                  { value: "10+", label: "خط منتجات" },
                  { value: "100%", label: "جودة مضمونة" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="text-2xl font-extrabold text-[#6c3fc2]">{stat.value}</div>
                    <div className="text-xs text-[#7b7484] mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — Image */}
            <div className="relative order-1 md:order-2">
              <div className="relative overflow-hidden rounded-[2.5rem] bg-[#f2f3f6] aspect-[4/5] max-h-[600px]">
                <Image
                  src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&q=80"
                  alt="Medical compression garments"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#6c3fc2]/30 via-transparent to-transparent" />
              </div>
              {/* Floating glass card overlay */}
              <div className="absolute -bottom-4 -start-4 md:-start-8 glass-card rounded-2xl p-4 shadow-ambient max-w-[200px]">
                <div className="text-[#006a6a] font-black text-3xl">99.9%</div>
                <p className="text-xs text-[#4a4453] mt-1">نسبة رضا العملاء</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust Signals ── */}
      <section className="py-14 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {trustSignals.map(({ icon: Icon, key, color }, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-3 p-6 rounded-3xl hover:bg-[#f2f3f6] transition-colors">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  color === "text-[#006a6a]" ? "bg-[#006a6a]/10" : "bg-[#6c3fc2]/10"
                }`}>
                  <Icon className={`h-6 w-6 ${color}`} />
                </div>
                <span className="text-sm font-medium text-[#191c1e]">
                  {t(`home.${key}` as any)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="py-24 bg-[#f2f3f6]">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div className="max-w-xl space-y-4">
              <span className="text-xs text-[#6c3fc2] font-bold uppercase tracking-widest">
                {t("common.categories")}
              </span>
              <h2 className="font-headline text-3xl md:text-5xl font-bold tracking-tight text-[#191c1e]">
                {t("home.ourCategories")}
              </h2>
              <p className="text-[#4a4453] text-lg">{t("home.heroSubtitle")}</p>
            </div>
            <Link href="/categories" className="text-[#6c3fc2] font-bold flex items-center gap-2 group">
              {t("common.viewAll")}
              <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const isActive = cat.status === "active";
              return (
                <div
                  key={cat.slug}
                  className={`group relative overflow-hidden rounded-3xl bg-white p-8 transition-all duration-300 shadow-sm ${
                    isActive
                      ? "hover:shadow-purple hover:-translate-y-1 cursor-pointer"
                      : "opacity-60 cursor-default"
                  }`}
                >
                  <div className="text-5xl mb-5">{cat.emoji}</div>
                  <h3 className="text-lg font-bold mb-3 text-[#191c1e]">
                    {t(`categories.${cat.slug.replace(/-([a-z])/g, (_, c) => c.toUpperCase())}` as any)}
                  </h3>

                  {isActive ? (
                    <Link
                      href={`/categories/${cat.slug}`}
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${cat.accentColor} group-hover:gap-2.5 transition-all`}
                    >
                      {t("common.viewAll")}
                      <ArrowLeft className="h-4 w-4 rotate-180 rtl:rotate-0" />
                    </Link>
                  ) : (
                    <span className="badge-coming-soon">{t("common.comingSoon")}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Features (Glassmorphism Cards) ── */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 md:px-24">
          <div className="text-center mb-14">
            <h2 className="font-headline text-3xl md:text-4xl font-bold text-[#191c1e] mb-4">{t("home.whyChooseUs")}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: "🏥", title: "جودة طبية عالية", desc: "منتجات مصنوعة وفق أعلى المعايير الطبية الدولية", accent: "bg-[#6c3fc2]/10" },
              { icon: "📐", title: "مقاسات متعددة", desc: "مجموعة شاملة من المقاسات تناسب جميع أجسام المرضى", accent: "bg-[#006a6a]/10" },
              { icon: "🚀", title: "تسليم سريع", desc: "شحن سريع وموثوق لجميع أنحاء مصر والدول العربية", accent: "bg-[#6c3fc2]/10" },
            ].map((item, i) => (
              <div key={i} className="glass-card p-10 rounded-[2.5rem] bg-[#f2f3f6] shadow-sm hover:shadow-ambient transition-all duration-300 hover:-translate-y-1">
                <div className={`w-14 h-14 ${item.accent} rounded-2xl flex items-center justify-center text-3xl mb-6`}>
                  {item.icon}
                </div>
                <h4 className="font-headline text-xl font-bold mb-4 text-[#191c1e]">{item.title}</h4>
                <p className="text-[#4a4453] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Success Stories Preview ── */}
      <section className="py-24 bg-[#f8f9fc]">
        <div className="container mx-auto px-4 text-center">
          <span className="text-xs text-[#6c3fc2] font-bold uppercase tracking-widest block mb-4">
            {t("successStories.title")}
          </span>
          <h2 className="font-headline text-3xl md:text-4xl font-bold mb-4 text-[#191c1e]">
            {t("successStories.title")}
          </h2>
          <p className="text-[#4a4453] max-w-lg mx-auto mb-14 leading-relaxed">
            {t("successStories.subtitle")}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { emoji: "💪", quote: "ساعدتني ملابس كومفاب على التعافي السريع بعد عملية شفط الدهون. جودة استثنائية!" },
              { emoji: "🌟", quote: "أنصح الجميع بمنتجات كومفاب لعلاج الحروق. نتائج رائعة ومريحة جداً" },
              { emoji: "🏆", quote: "بعد عملية دوالي الأوردة، كانت جوارب كومفاب الحل الأمثل لي" },
            ].map((story, i) => (
              <div key={i} className="relative bg-white rounded-3xl shadow-sm p-8 text-right hover:shadow-purple transition-all duration-300 hover:-translate-y-1">
                <div className="text-4xl mb-5">{story.emoji}</div>
                <p className="text-[#4a4453] italic mb-5 leading-relaxed text-sm">
                  &ldquo;{story.quote}&rdquo;
                </p>
                <p className="text-xs font-bold text-[#6c3fc2]">{t("successStories.anonymous")}</p>
              </div>
            ))}
          </div>

          <Link
            href="/success-stories"
            className="inline-flex items-center gap-2 mt-12 px-6 py-3 rounded-full text-[#6c3fc2] font-bold glass-card hover:bg-white/60 transition-colors"
          >
            {t("common.viewAll")} {t("successStories.title")}
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#6c3fc2] to-[#865add] rounded-3xl p-12 md:p-16 text-center text-white shadow-xl shadow-[#6c3fc2]/20">
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: "radial-gradient(circle at 30% 50%, white 0%, transparent 60%), radial-gradient(circle at 70% 30%, white 0%, transparent 50%)" }} />
            <h2 className="relative font-headline text-3xl md:text-4xl font-extrabold mb-4">
              ابدأ رحلة التعافي معنا
            </h2>
            <p className="relative text-white/80 max-w-md mx-auto mb-8 leading-relaxed">
              تصفح مجموعتنا الكاملة من الملابس الطبية الضاغطة واعثر على المنتج المناسب لاحتياجاتك
            </p>
            <Link
              href="/products"
              className="relative inline-block bg-white text-[#6c3fc2] px-8 py-4 rounded-full font-bold shadow-xl hover:bg-white/90 transition-colors"
            >
              {t("home.shopNow")}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
