import Link from "next/link";
import { useTranslations } from "next-intl";
import { HeroSection } from "@/components/organisms/HeroSection";
import { CategoryCard } from "@/components/molecules/CategoryCard";
import { ReviewCard } from "@/components/molecules/ReviewCard";
import { Button } from "@/components/atoms/Button";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { ChevronRight } from "lucide-react";

// Fake categories data
const categories = [
  { slug: "burns-garments", emoji: "🔥", status: "active" as const },
  { slug: "cosmetic-surgery", emoji: "✨", status: "active" as const },
  { slug: "liposuction", emoji: "💎", status: "active" as const },
  { slug: "varicose-veins", emoji: "🦵", status: "active" as const },
  { slug: "neck-holders", emoji: "🩹", status: "active" as const },
  { slug: "hernia-belts", emoji: "🏋️", status: "under_development" as const },
];

export default function HomePage() {
  const t = useTranslations();

  return (
    <div className="flex-1">
      <HeroSection
        badgeText={`${t("common.appName")} v2.0`}
        headlineStart={t("home.heroTitle").split(" ").slice(0, 2).join(" ")}
        headlineAccent={t("home.heroTitle").split(" ").slice(2).join(" ") || "الطبية"}
        headlineEnd=""
        subtitle={t("home.heroSubtitle")}
        primaryCta={{ label: t("home.shopNow"), href: "/products" }}
        secondaryCta={{ label: t("successStories.title"), href: "/success-stories" }}
        stats={[
          { value: "500+", label: "عميل راضٍ" },
          { value: "10+", label: "خط منتجات" },
          { value: "100%", label: "جودة مضمونة" },
        ]}
      />

      {/* ── Featured Medical Garments (Bento Grid — Stitch pattern) ── */}
      <section className="py-32 px-4 md:px-8 lg:px-24 bg-[var(--surface-container-low)]">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="max-w-xl space-y-4">
            <Heading level={2} className="text-4xl md:text-5xl tracking-tight">
              {t("home.ourCategories")}
            </Heading>
            <p className="text-[var(--on-surface-variant)] text-lg">
              {t("home.heroSubtitle")}
            </p>
          </div>
          <Link
            href="/categories"
            className="text-[var(--primary)] font-bold flex items-center gap-2 group"
          >
            {t("common.viewAll")}
            <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Bento Grid — 12-column, Stitch-matched */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[800px]">
          {/* Large featured card */}
          <div className="md:col-span-8 group relative overflow-hidden rounded-[2rem] bg-[var(--surface-container-lowest)]">
            <div className="w-full h-full min-h-[300px] bg-gradient-to-br from-[var(--primary)]/5 to-[var(--secondary)]/5 flex items-center justify-center">
              <span className="text-[10rem] opacity-10">🏥</span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-8 start-8 text-white">
              <span className="font-label text-xs bg-white/20 backdrop-blur-md px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">
                {t("common.featured")}
              </span>
              <h3 className="text-3xl font-headline font-bold">ملابس علاج الحروق</h3>
              <p className="text-white/80 max-w-xs mt-2">أقمشة طبية مقاومة للبكتيريا مصممة لراحة المريض أثناء التعافي</p>
            </div>
          </div>

          {/* Side card */}
          <div className="md:col-span-4 group relative overflow-hidden rounded-[2rem] bg-[var(--secondary-container)]">
            <div className="w-full h-full min-h-[300px] bg-gradient-to-br from-[var(--secondary)]/20 to-[var(--secondary)]/5 flex items-center justify-center">
              <span className="text-[8rem] opacity-20">💎</span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--secondary)]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute bottom-8 start-8">
              <h3 className="text-2xl font-headline font-bold text-[var(--on-surface)]">ملابس شفط الدهون</h3>
              <p className="text-sm opacity-80 text-[var(--on-surface-variant)]">أقمشة مرنة رباعية الاتجاه مضادة للميكروبات</p>
            </div>
          </div>

          {/* Stats card */}
          <div className="md:col-span-4 group relative overflow-hidden rounded-[2rem] bg-[var(--surface-container-lowest)] shadow-sm">
            <div className="p-8 h-full flex flex-col justify-between">
              <div>
                <span className="text-[var(--secondary)] font-black text-4xl mb-4 block italic">99.9%</span>
                <h3 className="text-xl font-headline font-bold mb-2">مقاومة البكتيريا</h3>
                <p className="text-[var(--on-surface-variant)] text-sm">ألياف مملوءة بأيونات الفضة منسوجة في كل منتج</p>
              </div>
              <div className="w-full h-40 rounded-xl mt-6 bg-gradient-to-r from-[var(--primary)]/5 to-[var(--secondary)]/5 flex items-center justify-center">
                <span className="text-6xl opacity-20">🧬</span>
              </div>
            </div>
          </div>

          {/* Wide CTA card */}
          <div className="md:col-span-8 group relative overflow-hidden rounded-[2rem] bg-[var(--primary)]">
            <div className="absolute inset-0 flex items-center justify-center opacity-10">
              <Icon name="medical_services" filled className="text-white" style={{ fontSize: "20rem" }} />
            </div>
            <div className="relative z-10 p-12 h-full flex flex-col justify-center text-white">
              <h3 className="text-4xl font-headline font-bold mb-4">جميع المنتجات الطبية</h3>
              <p className="text-xl text-white/70 max-w-md mb-8">
                ملابس طبية ضاغطة بتصميم عصري ودقة سريرية. تصفح مجموعتنا الكاملة الآن.
              </p>
              <Button
                variant="outline"
                className="w-fit border-2 border-white/30 hover:bg-white hover:text-[var(--primary)] transition-all px-8 py-3 rounded-full font-bold text-white"
                asChild
              >
                <Link href="/products">{t("home.shopNow")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trusted By (Stitch: grayscale logos) ── */}
      <section className="py-24 px-4 md:px-8 lg:px-24 bg-white">
        <div className="text-center mb-16">
          <SectionLabel className="mb-4 flex justify-center">{t("home.trustSignal1")}</SectionLabel>
          <Heading level={2} className="text-3xl">
            شريك موثوق لأفضل المؤسسات الطبية
          </Heading>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-12 items-center opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
          {["مستشفى القاهرة", "دار الشفاء", "مستشفى السلام", "المركز الطبي", "مستشفى الأمل", "العيادة الدولية"].map((name) => (
            <div key={name} className="flex justify-center">
              <div className="h-12 w-32 bg-[var(--on-surface-variant)]/20 rounded-lg flex items-center justify-center font-black tracking-tighter text-sm text-[var(--on-surface)]">
                {name}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Bento (Stitch: 3 glass cards) ── */}
      <section className="px-4 md:px-8 lg:px-24 py-32 bg-white">
        <div className="text-center mb-14">
          <Heading level={2} className="mb-4">{t("home.whyChooseUs")}</Heading>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: "medical_services", title: "جودة طبية عالية", desc: "منتجات مصنوعة وفق أعلى المعايير الطبية الدولية", iconBg: "bg-[var(--primary)]/10", iconColor: "text-[var(--primary)]" },
            { icon: "eco", title: "أقمشة صديقة للبيئة", desc: "90% من أقمشتنا من مصادر معاد تدويرها ومنسوجة بخيوط طبية فائقة الدقة", iconBg: "bg-[var(--secondary)]/10", iconColor: "text-[var(--secondary)]" },
            { icon: "verified_user", title: "ضمان مدى الحياة", desc: "منتجاتنا مضمونة لـ 200 دورة غسيل صناعي بدون فقدان للجودة", iconBg: "bg-[var(--primary)]/10", iconColor: "text-[var(--primary)]" },
          ].map((item, i) => (
            <div key={i} className="glass-card p-10 rounded-[2.5rem] bg-[var(--surface-container-low)] border-none shadow-sm hover:-translate-y-1 transition-all duration-300">
              <div className={`w-14 h-14 ${item.iconBg} rounded-2xl flex items-center justify-center ${item.iconColor} mb-6`}>
                <Icon name={item.icon} className="text-3xl" />
              </div>
              <h4 className="font-headline text-2xl font-bold mb-4">{item.title}</h4>
              <p className="text-[var(--on-surface-variant)] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Success Stories Preview ── */}
      <section className="py-24 bg-[var(--surface-container-low)]">
        <div className="container mx-auto px-4 text-center">
          <SectionLabel className="mb-4 flex justify-center">{t("successStories.title")}</SectionLabel>
          <Heading level={2} className="mb-4">{t("successStories.title")}</Heading>
          <p className="text-[var(--on-surface-variant)] max-w-lg mx-auto mb-14 leading-relaxed">
            {t("successStories.subtitle")}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { emoji: "💪", quote: "ساعدتني ملابس كومفاب على التعافي السريع بعد عملية شفط الدهون. جودة استثنائية!" },
              { emoji: "🌟", quote: "أنصح الجميع بمنتجات كومفاب لعلاج الحروق. نتائج رائعة ومريحة جداً" },
              { emoji: "🏆", quote: "بعد عملية دوالي الأوردة، كانت جوارب كومفاب الحل الأمثل لي" },
            ].map((story, i) => (
              <ReviewCard
                key={i}
                author={t("successStories.anonymous")}
                quote={story.quote}
                emoji={story.emoji}
                rating={5}
                className="text-start"
              />
            ))}
          </div>

          <Button variant="science" size="lg" className="mt-12 gap-2 text-sm" asChild>
             <Link href="/success-stories">
              {t("common.viewAll")} {t("successStories.title")}
             </Link>
          </Button>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden gradient-primary rounded-[2.5rem] p-12 md:p-16 text-center text-white shadow-primary-cta">
            {/* Decorative overlay */}
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: "radial-gradient(circle at 30% 50%, white 0%, transparent 60%), radial-gradient(circle at 70% 30%, white 0%, transparent 50%)" }} />
            <div className="absolute inset-0 flex items-center justify-center opacity-10">
              <Icon name="medical_services" filled className="text-white" style={{ fontSize: "20rem" }} />
            </div>

            <h2 className="relative font-headline text-3xl md:text-4xl font-extrabold mb-4">
              ابدأ رحلة التعافي معنا
            </h2>
            <p className="relative text-white/80 max-w-md mx-auto mb-8 leading-relaxed">
              تصفح مجموعتنا الكاملة من الملابس الطبية الضاغطة واعثر على المنتج المناسب لاحتياجاتك
            </p>
            <Button size="xl" variant="science" asChild className="bg-white hover:bg-white/90 text-[var(--primary)] border-none relative">
              <Link href="/products" className="shadow-xl">
                {t("home.shopNow")}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
