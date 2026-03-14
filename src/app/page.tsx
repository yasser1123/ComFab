import { useTranslations } from "next-intl";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  const t = useTranslations();

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/4 start-1/4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" />
          <div className="absolute top-1/3 end-1/4 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-700" />
          <div className="absolute bottom-1/4 start-1/2 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="relative container mx-auto px-4 py-24 md:py-32 lg:py-40">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-8 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              {t("common.appName")} — {t("categories.burnsGarments")}
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-6 tracking-tight">
              {t("home.heroTitle")}
            </h1>

            <p className="text-lg md:text-xl text-blue-100/80 mb-10 max-w-2xl mx-auto leading-relaxed">
              {t("home.heroSubtitle")}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-white text-slate-900 hover:bg-blue-50 font-semibold shadow-xl shadow-black/20 text-base px-8"
              >
                {t("home.shopNow")}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 text-base px-8"
              >
                {t("successStories.title")}
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 start-0 end-0">
          <svg viewBox="0 0 1440 80" className="w-full h-auto fill-white dark:fill-slate-950" preserveAspectRatio="none">
            <path d="M0,64L48,58.7C96,53,192,43,288,42.7C384,43,480,53,576,56C672,59,768,53,864,48C960,43,1056,37,1152,37.3C1248,37,1344,43,1392,45.3L1440,48L1440,80L1392,80C1344,80,1248,80,1152,80C1056,80,960,80,864,80C768,80,672,80,576,80C480,80,384,80,288,80C192,80,96,80,48,80L0,80Z" />
          </svg>
        </div>
      </section>

      {/* Trust Signals */}
      <section className="py-12 border-b border-slate-100">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: "🏥", text: t("home.trustSignal1") },
              { icon: "🚚", text: t("home.trustSignal2") },
              { icon: "💬", text: t("home.trustSignal3") },
              { icon: "✅", text: t("home.trustSignal4") },
            ].map((signal, i) => (
              <div
                key={i}
                className="flex flex-col items-center text-center gap-3"
              >
                <span className="text-3xl">{signal.icon}</span>
                <span className="text-sm font-medium text-slate-600">
                  {signal.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Preview */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">{t("home.ourCategories")}</h2>
            <p className="text-slate-500 max-w-lg mx-auto">
              {t("home.heroSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Active Categories */}
            {[
              { name: t("categories.burnsGarments"), status: "active", emoji: "🔥" },
              { name: t("categories.cosmeticSurgery"), status: "active", emoji: "✨" },
              { name: t("categories.liposuction"), status: "active", emoji: "💎" },
              { name: t("categories.varicoseVeins"), status: "active", emoji: "🦵" },
              { name: t("categories.neckHolders"), status: "active", emoji: "🩹" },
              { name: t("categories.herniaBelts"), status: "coming_soon", emoji: "🏋️" },
            ].map((cat, i) => (
              <div
                key={i}
                className={`group relative overflow-hidden rounded-2xl border p-8 transition-all duration-300 ${
                  cat.status === "active"
                    ? "bg-white hover:shadow-xl hover:-translate-y-1 cursor-pointer border-slate-200"
                    : "bg-slate-50/50 border-dashed border-slate-300 cursor-default"
                }`}
              >
                <div className="text-4xl mb-4">{cat.emoji}</div>
                <h3 className="text-lg font-semibold mb-2">{cat.name}</h3>
                {cat.status === "coming_soon" ? (
                  <span className="badge-coming-soon">
                    {t("common.comingSoon")}
                  </span>
                ) : (
                  <span className="text-sm text-blue-600 font-medium group-hover:underline">
                    {t("common.viewAll")} →
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Success Stories Preview */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-3">
            {t("successStories.title")}
          </h2>
          <p className="text-slate-500 max-w-lg mx-auto mb-12">
            {t("successStories.subtitle")}
          </p>

          <div className="flex justify-center">
            <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md border border-slate-100">
              <div className="text-5xl mb-6">💪</div>
              <p className="text-slate-600 italic mb-4 leading-relaxed">
                &ldquo;{t("successStories.subtitle")}&rdquo;
              </p>
              <p className="text-sm font-semibold text-slate-800">
                — {t("successStories.anonymous")}
              </p>
            </div>
          </div>

          <Button variant="outline" className="mt-10">
            {t("common.viewAll")} {t("successStories.title")}
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <h3 className="text-xl font-bold mb-4 gradient-text">
                {t("common.appName")}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {t("footer.aboutDescription")}
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">{t("footer.quickLinks")}</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li className="hover:text-white transition-colors cursor-pointer">
                  {t("common.home")}
                </li>
                <li className="hover:text-white transition-colors cursor-pointer">
                  {t("common.products")}
                </li>
                <li className="hover:text-white transition-colors cursor-pointer">
                  {t("successStories.title")}
                </li>
                <li className="hover:text-white transition-colors cursor-pointer">
                  {t("footer.contactUs")}
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">{t("footer.contactUs")}</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>info@comfab.com</li>
                <li>+20 123 456 7890</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-sm text-slate-500">
            © {new Date().getFullYear()} ComFab. {t("footer.allRightsReserved")}
          </div>
        </div>
      </footer>
    </main>
  );
}
