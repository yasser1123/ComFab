import Link from "next/link";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations();

  return (
    <footer className="bg-slate-950 border-t border-[#32b0b0]/20 text-slate-400 py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <h3 className="text-2xl font-extrabold mb-4 gradient-text inline-block">
              {t("common.appName")}
            </h3>
            <p className="text-sm leading-relaxed max-w-sm text-slate-400">
              {t("footer.aboutDescription")}
            </p>
            <div className="flex gap-3 mt-6">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white text-xs font-bold">f</div>
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white text-xs font-bold">in</div>
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white text-xs font-bold">tw</div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-5">{t("footer.quickLinks")}</h4>
            <ul className="space-y-3 text-sm">
              {[
                { href: "/", label: t("common.home") },
                { href: "/products", label: t("common.products") },
                { href: "/categories", label: t("common.categories") },
                { href: "/success-stories", label: t("successStories.title") },
                { href: "/contact", label: t("footer.contactUs") },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#32b0b0] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-5">{t("footer.contactUs")}</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <span className="text-[#32b0b0]">✉</span>
                info@comfab.com
              </li>
              <li className="flex items-center gap-2" dir="ltr">
                <span className="text-[#32b0b0]">☎</span>
                +20 123 456 7890
              </li>
            </ul>

            {/* Newsletter mini */}
            <div className="mt-6">
              <p className="text-xs text-slate-500 mb-3">{t("common.getNotified")}</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="email@example.com"
                  className="flex-1 min-w-0 rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#32b0b0]"
                />
                <button className="gradient-primary text-white px-3 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap">
                  {t("common.submit")}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <p>© {new Date().getFullYear()} ComFab. {t("footer.allRightsReserved")}.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-[#32b0b0] transition-colors">{t("footer.privacyPolicy")}</Link>
            <Link href="/terms" className="hover:text-[#32b0b0] transition-colors">{t("footer.termsOfService")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
