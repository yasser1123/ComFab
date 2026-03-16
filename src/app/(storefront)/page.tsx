import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, Truck, Headphones, Award, ChevronRight } from "lucide-react";

const categories = [
  { slug: "burns-garments", emoji: "🔥", status: "active" as const, colorClass: "from-orange-50 to-amber-50 border-orange-200", accentColor: "text-orange-600" },
  { slug: "cosmetic-surgery", emoji: "✨", status: "active" as const, colorClass: "from-pink-50 to-rose-50 border-pink-200", accentColor: "text-pink-600" },
  { slug: "liposuction", emoji: "💎", status: "active" as const, colorClass: "from-blue-50 to-cyan-50 border-blue-200", accentColor: "text-blue-600" },
  { slug: "varicose-veins", emoji: "🦵", status: "active" as const, colorClass: "from-teal-50 to-emerald-50 border-teal-200", accentColor: "text-teal-600" },
  { slug: "neck-holders", emoji: "🩹", status: "active" as const, colorClass: "from-violet-50 to-purple-50 border-violet-200", accentColor: "text-violet-600" },
  { slug: "hernia-belts", emoji: "🏋️", status: "coming_soon" as const, colorClass: "from-slate-50 to-gray-50 border-slate-200", accentColor: "text-slate-400" },
];

const trustSignals = [
  { icon: CheckCircle2, key: "trustSignal1", color: "text-[#32b0b0]" },
  { icon: Truck, key: "trustSignal2", color: "text-[#9469ec]" },
  { icon: Headphones, key: "trustSignal3", color: "text-[#32b0b0]" },
  { icon: Award, key: "trustSignal4", color: "text-[#9469ec]" },
];

export default function HomePage() {
  const t = useTranslations();

  return (
    <main className="min-h-screen">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden gradient-hero text-white">
        {/* Animated gradient orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 start-1/5 w-96 h-96 rounded-full opacity-20 blur-3xl"
            style={{ background: "#32b0b0", animation: "pulse 4s cubic-bezier(0.4,0,0.6,1) infinite" }} />
          <div className="absolute top-1/3 end-1/5 w-96 h-96 rounded-full opacity-15 blur-3xl"
            style={{ background: "#9469ec", animation: "pulse 4s cubic-bezier(0.4,0,0.6,1) infinite", animationDelay: "1s" }} />
          <div className="absolute bottom-1/4 start-1/2 w-72 h-72 rounded-full opacity-10 blur-3xl"
            style={{ background: "#32b0b0", animation: "pulse 4s cubic-bezier(0.4,0,0.6,1) infinite", animationDelay: "2s" }} />
        </div>

        {/* Gradient mesh overlay */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "radial-gradient(circle at 20% 50%, #32b0b0 0%, transparent 50%), radial-gradient(circle at 80% 20%, #9469ec 0%, transparent 50%)"
          }} />

        <div className="relative container mx-auto px-4 py-28 md:py-36 lg:py-44">
          <div className="max-w-3xl mx-auto text-center">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full glass-teal text-sm font-medium mb-8">
              <span className="w-2 h-2 rounded-full bg-[#32b0b0] animate-pulse" />
              <span className="text-[#32b0b0] font-semibold">{t("common.appName")}</span>
              <span className="text-white/60">·</span>
              <span className="text-white/80">{t("categories.burnsGarments")}</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold leading-tight mb-6 tracking-tight">
              <span className="gradient-text">{t("home.heroTitle")}</span>
            </h1>

            <p className="text-lg md:text-xl text-white/70 mb-10 max-w-2xl mx-auto leading-relaxed">
              {t("home.heroSubtitle")}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" asChild>
                <Link href="/products">
                  {t("home.shopNow")}
                  <ChevronRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button
                size="xl"
                className="border border-white/25 bg-white/8 text-white hover:bg-white/15 backdrop-blur-sm rounded-2xl"
                asChild
              >
                <Link href="/success-stories">
                  {t("successStories.title")}
                </Link>
              </Button>
            </div>

            {/* Stats */}
            <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
              {[
                { value: "500+", label: "عميل راضٍ" },
                { value: "10+", label: "خط منتجات" },
                { value: "100%", label: "جودة مضمونة" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl md:text-3xl font-extrabold gradient-text">{stat.value}</div>
                  <div className="text-xs text-white/50 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 start-0 end-0">
          <svg viewBox="0 0 1440 80" className="w-full h-auto fill-white" preserveAspectRatio="none">
            <path d="M0,64L48,58.7C96,53,192,43,288,42.7C384,43,480,53,576,56C672,59,768,53,864,48C960,43,1056,37,1152,37.3C1248,37,1344,43,1392,45.3L1440,48L1440,80L1392,80C1344,80,1248,80,1152,80C1056,80,960,80,864,80C768,80,672,80,576,80C480,80,384,80,288,80C192,80,96,80,48,80L0,80Z" />
          </svg>
        </div>
      </section>

      {/* ── Trust Signals ── */}
      <section className="py-14 border-b border-slate-100">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {trustSignals.map(({ icon: Icon, key, color }, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-3 p-4 rounded-2xl hover:bg-slate-50 transition-colors">
                <div className={`w-12 h-12 rounded-2xl gradient-section flex items-center justify-center`}>
                  <Icon className={`h-6 w-6 ${color}`} />
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {t(`home.${key}` as any)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#32b0b0]/10 text-[#1e9090] text-sm font-semibold mb-4">
              {t("common.categories")}
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
              {t("home.ourCategories")}
            </h2>
            <p className="text-slate-500 max-w-lg mx-auto leading-relaxed">
              {t("home.heroSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat) => {
              const isActive = cat.status === "active";
              return (
                <div
                  key={cat.slug}
                  className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-8 transition-all duration-300 ${cat.colorClass} ${
                    isActive
                      ? "hover:shadow-lg hover:-translate-y-1 cursor-pointer hover:shadow-[#32b0b0]/10"
                      : "opacity-60 cursor-default"
                  }`}
                >
                  {/* Gradient accent corner */}
                  {isActive && (
                    <div className="absolute top-0 end-0 w-24 h-24 gradient-primary opacity-5 rounded-bl-full" />
                  )}

                  <div className="text-5xl mb-5">{cat.emoji}</div>
                  <h3 className="text-lg font-bold mb-3 text-slate-800">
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

          <div className="text-center mt-10">
            <Button variant="outline" size="lg" asChild>
              <Link href="/categories">
                {t("common.viewAll")} {t("common.categories")}
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Why Choose Us ── */}
      <section className="py-24 gradient-section">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4">{t("home.whyChooseUs")}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { icon: "🏥", title: "جودة طبية عالية", desc: "منتجات مصنوعة وفق أعلى المعايير الطبية الدولية" },
              { icon: "📐", title: "مقاسات متعددة", desc: "مجموعة شاملة من المقاسات تناسب جميع أجسام المرضى" },
              { icon: "🚀", title: "تسليم سريع", desc: "شحن سريع وموثوق لجميع أنحاء مصر والدول العربية" },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 shadow-sm border border-white hover:shadow-gradient transition-all duration-300 hover:-translate-y-1 text-center">
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="font-bold text-slate-800 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Success Stories Preview ── */}
      <section className="py-24">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#9469ec]/10 text-[#9469ec] text-sm font-semibold mb-4">
            {t("successStories.title")}
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
            {t("successStories.title")}
          </h2>
          <p className="text-slate-500 max-w-lg mx-auto mb-14 leading-relaxed">
            {t("successStories.subtitle")}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { emoji: "💪", quote: "ساعدتني ملابس كومفاب على التعافي السريع بعد عملية شفط الدهون. جودة استثنائية!" },
              { emoji: "🌟", quote: "أنصح الجميع بمنتجات كومفاب لعلاج الحروق. نتائج رائعة ومريحة جداً" },
              { emoji: "🏆", quote: "بعد عملية دوالي الأوردة، كانت جوارب كومفاب الحل الأمثل لي" },
            ].map((story, i) => (
              <div key={i} className="relative bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-right hover:shadow-purple transition-all duration-300">
                <div className="absolute top-0 start-0 w-full h-1 gradient-primary rounded-t-2xl" />
                <div className="text-4xl mb-5">{story.emoji}</div>
                <p className="text-slate-600 italic mb-5 leading-relaxed text-sm">
                  &ldquo;{story.quote}&rdquo;
                </p>
                <p className="text-xs font-semibold gradient-text">{t("successStories.anonymous")}</p>
              </div>
            ))}
          </div>

          <Button size="lg" className="mt-12" variant="outline" asChild>
            <Link href="/success-stories">
              {t("common.viewAll")} {t("successStories.title")}
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden gradient-primary rounded-3xl p-12 md:p-16 text-center text-white shadow-gradient">
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: "radial-gradient(circle at 30% 50%, white 0%, transparent 60%), radial-gradient(circle at 70% 30%, white 0%, transparent 50%)" }} />
            <h2 className="relative text-3xl md:text-4xl font-extrabold mb-4">
              ابدأ رحلة التعافي معنا
            </h2>
            <p className="relative text-white/80 max-w-md mx-auto mb-8 leading-relaxed">
              تصفح مجموعتنا الكاملة من الملابس الطبية الضاغطة واعثر على المنتج المناسب لاحتياجاتك
            </p>
            <Button
              size="xl"
              className="bg-white text-[#32b0b0] hover:bg-white/90 font-bold shadow-xl"
              asChild
            >
              <Link href="/products">{t("home.shopNow")}</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
