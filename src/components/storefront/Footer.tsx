import Link from "next/link";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations();

  return (
    <footer className="bg-[#f2f3f6]">
      <div className="container mx-auto px-4 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 py-16">
          {/* Brand */}
          <div className="space-y-6">
            <div className="text-lg font-black tracking-tighter text-[#6c3fc2]">
              {t("common.appName")}
            </div>
            <p className="text-sm leading-relaxed text-[#7b7484]">
              {t("footer.aboutDescription")}
            </p>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#e1e2e5] flex items-center justify-center text-[#4a4453] hover:bg-[#6c3fc2] hover:text-white transition-colors cursor-pointer text-xs font-bold">
                f
              </div>
              <div className="w-8 h-8 rounded-full bg-[#e1e2e5] flex items-center justify-center text-[#4a4453] hover:bg-[#6c3fc2] hover:text-white transition-colors cursor-pointer text-xs font-bold">
                in
              </div>
              <div className="w-8 h-8 rounded-full bg-[#e1e2e5] flex items-center justify-center text-[#4a4453] hover:bg-[#6c3fc2] hover:text-white transition-colors cursor-pointer text-xs font-bold">
                tw
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="uppercase text-xs font-bold tracking-widest mb-6 text-[#006a6a]">
              {t("footer.quickLinks")}
            </h5>
            <ul className="space-y-4 text-sm">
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
                    className="text-[#7b7484] hover:text-[#6c3fc2] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h5 className="uppercase text-xs font-bold tracking-widest mb-6 text-[#006a6a]">
              {t("footer.contactUs")}
            </h5>
            <ul className="space-y-4 text-sm text-[#7b7484]">
              <li className="flex items-center gap-2">
                <span className="text-[#006a6a]">✉</span>
                info@comfab.com
              </li>
              <li className="flex items-center gap-2" dir="ltr">
                <span className="text-[#006a6a]">☎</span>
                +20 123 456 7890
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h5 className="uppercase text-xs font-bold tracking-widest mb-6 text-[#006a6a]">
              Newsletter
            </h5>
            <p className="text-sm text-[#7b7484] mb-4">{t("common.getNotified")}</p>
            <div className="flex bg-white rounded-full p-1 shadow-sm focus-within:ring-2 ring-[#6c3fc2]/20">
              <input
                type="email"
                className="bg-transparent border-none focus:ring-0 text-sm flex-grow px-4 outline-none"
                placeholder="email@example.com"
              />
              <button className="gradient-primary text-white p-2.5 rounded-full flex items-center justify-center hover:opacity-90 transition-opacity">
                →
              </button>
            </div>
          </div>
        </div>

        <div className="py-8 text-center">
          <p className="text-[#7b7484] text-sm uppercase tracking-[0.2em]">
            © {new Date().getFullYear()} ComFab. {t("footer.allRightsReserved")}
          </p>
        </div>
      </div>
    </footer>
  );
}
