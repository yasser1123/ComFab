import Link from "next/link";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations();

  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-300 py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <h3 className="text-xl font-bold mb-4 gradient-text inline-block">
              {t("common.appName")}
            </h3>
            <p className="text-sm leading-relaxed max-w-sm">
              {t("footer.aboutDescription")}
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">{t("footer.quickLinks")}</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  {t("common.home")}
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  {t("common.products")}
                </Link>
              </li>
              <li>
                <Link href="/success-stories" className="hover:text-white transition-colors">
                  {t("successStories.title")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  {t("footer.contactUs")}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">{t("footer.contactUs")}</h4>
            <ul className="space-y-3 text-sm">
              <li>info@comfab.com</li>
              <li dir="ltr" className="text-left md:text-right">+20 123 456 7890</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 mt-12 pt-8 text-center text-sm">
          <p>© {new Date().getFullYear()} ComFab. {t("footer.allRightsReserved")}.</p>
        </div>
      </div>
    </footer>
  );
}
