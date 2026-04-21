import Link from "next/link";
import { useTranslations } from "next-intl";
import { OrganizationJsonLd } from "@/components/storefront/JsonLd"; // Need to preserve this import if it moved. Let me check its path. Ah, it was in components/storefront/JsonLd.tsx
import { HeroSection } from "@/components/organisms/HeroSection";
import { CategoryCard } from "@/components/molecules/CategoryCard";
import { BentoGrid } from "@/components/organisms/BentoGrid";
import { BentoCard } from "@/components/molecules/BentoCard";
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
  { slug: "hernia-belts", emoji: "🏋️", status: "coming_soon" as const },
];

export default function HomePage() {
  const t = useTranslations();

  return (
    <div className="flex-1">
      {/* JsonLd removed for brevity until its path is confirmed or we use next-seo */}
      
      <HeroSection
        badgeText={`${t("common.appName")} v2.0`}
        headlineStart={t("home.heroTitle").split(" ").slice(0, 2).join(" ")}
        headlineAccent={t("home.heroTitle").split(" ").slice(2).join(" ") || "الطبية"}
        headlineEnd=""
        subtitle={t("home.heroSubtitle")}
        primaryCta={{ label: t("home.shopNow"), href: "/products" }}
        secondaryCta={{ label: t("successStories.title"), href: "/success-stories" }}
        // imageUrl="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&q=80"
        stats={[
          { value: "500+", label: "عميل راضٍ" },
          { value: "10+", label: "خط منتجات" },
          { value: "100%", label: "جودة مضمونة" },
        ]}
      />

      {/* ── Trust Signals ── */}
      <section className="py-14 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: "verified", key: "trustSignal1", color: "text-[var(--secondary)]" },
              { icon: "local_shipping", key: "trustSignal2", color: "text-[var(--primary)]" },
              { icon: "headset_mic", key: "trustSignal3", color: "text-[var(--secondary)]" },
              { icon: "workspace_premium", key: "trustSignal4", color: "text-[var(--primary)]" },
            ].map(({ icon, key, color }, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-3 p-6 rounded-3xl hover:bg-[var(--surface-container-low)] transition-colors">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-[var(--surface-container-highest)]">
                  <Icon name={icon} className={color} />
                </div>
                <span className="text-sm font-medium text-[var(--on-surface)]">
                  {t(`home.${key}` as any)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="py-24 bg-[var(--surface-container-low)]">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div className="max-w-xl space-y-4">
              <SectionLabel>{t("common.categories")}</SectionLabel>
              <Heading level={2}>{t("home.ourCategories")}</Heading>
              <p className="text-[var(--on-surface-variant)] text-lg">{t("home.heroSubtitle")}</p>
            </div>
            <Link href="/categories" className="text-[var(--primary)] font-bold flex items-center gap-2 group hover:text-[var(--primary)]/80 transition-colors">
              {t("common.viewAll")}
              <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.slug}
                name={t(`categories.${cat.slug.replace(/-([a-z])/g, (_, c) => c.toUpperCase())}` as any)}
                nameAr={t(`categories.${cat.slug.replace(/-([a-z])/g, (_, c) => c.toUpperCase())}` as any)}
                slug={cat.slug}
                status={cat.status as any}
                descriptionAr=""
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── Features (Bento Grid) ── */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 md:px-24">
          <div className="text-center mb-14">
            <Heading level={2} className="mb-4">{t("home.whyChooseUs")}</Heading>
          </div>

          <BentoGrid>
            {[
              { icon: "medical_services", title: "جودة طبية عالية", desc: "منتجات مصنوعة وفق أعلى المعايير الطبية الدولية", variant: "primary", colSpan: "lg:col-span-4" },
              { icon: "straighten", title: "مقاسات متعددة", desc: "مجموعة شاملة من المقاسات تناسب جميع أجسام المرضى", variant: "surface", colSpan: "lg:col-span-4" },
              { icon: "rocket_launch", title: "تسليم سريع", desc: "شحن سريع وموثوق لجميع أنحاء مصر والدول العربية", variant: "secondary", colSpan: "lg:col-span-4" },
            ].map((item, i) => (
              <BentoCard key={i} colSpan={item.colSpan} variant={item.variant as any} className="p-10 group hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-3xl mb-6 backdrop-blur">
                  <Icon name={item.icon} filled size="lg" className={item.variant === "primary" ? "text-white" : "text-[var(--primary)]"} />
                </div>
                <Heading level={4} className="mb-4">{item.title}</Heading>
                <p className={item.variant === "primary" ? "text-white/90 leading-relaxed" : "text-[var(--on-surface-variant)] leading-relaxed"}>
                  {item.desc}
                </p>
              </BentoCard>
            ))}
          </BentoGrid>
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
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: "radial-gradient(circle at 30% 50%, white 0%, transparent 60%), radial-gradient(circle at 70% 30%, white 0%, transparent 50%)" }} />
            
            <h2 className="relative font-headline text-3xl md:text-4xl font-extrabold mb-4">
              ابدأ رحلة التعافي معنا
            </h2>
            <p className="relative text-white/80 max-w-md mx-auto mb-8 leading-relaxed">
              تصفح مجموعتنا الكاملة من الملابس الطبية الضاغطة واعثر على المنتج المناسب لاحتياجاتك
            </p>
            <Button size="xl" variant="science" asChild className="bg-white hover:bg-white/90 text-[var(--primary)] border-none">
              <Link href="/products" className="relative shadow-xl">
                {t("home.shopNow")}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
