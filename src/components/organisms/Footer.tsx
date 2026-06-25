import Link from "next/link";
import { useTranslations } from "next-intl";
import { NewsletterInput } from "@/components/molecules/NewsletterInput";

/**
 * Footer — Organism
 *
 * 4-column footer with brand, links, contact, and newsletter.
 * Migrated from storefront/Footer.tsx with Clinical Ethereal tokens.
 */
export function Footer() {
  const t = useTranslations();

  return (
    <footer className="bg-[var(--surface-container-low)]">
      <div className="container mx-auto px-4 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 py-16">
          {/* Brand */}
          <div className="space-y-6">
            <div className="text-lg font-black tracking-tighter text-[var(--primary)]">
              {t("common.appName")}
            </div>
            <p className="text-sm leading-relaxed text-[var(--outline)]">
              {t("footer.aboutDescription")}
            </p>
            <div className="flex gap-3">
              {["f", "in", "tw"].map((label) => (
                <div
                  key={label}
                  className="w-8 h-8 rounded-full bg-[var(--surface-container-highest)] flex items-center justify-center text-[var(--on-surface-variant)] hover:bg-[var(--primary)] hover:text-white transition-colors cursor-pointer text-xs font-bold"
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="uppercase text-xs font-bold tracking-widest mb-6 text-[var(--secondary)]">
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
                    className="text-[var(--outline)] hover:text-[var(--primary)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h5 className="uppercase text-xs font-bold tracking-widest mb-6 text-[var(--secondary)]">
              {t("footer.contactUs")}
            </h5>
            <ul className="space-y-4 text-sm text-[var(--outline)]">
              <li className="flex items-center gap-2">
                <span className="text-[var(--secondary)]">✉</span>
                info@comfab.com
              </li>
              <li className="flex items-center gap-2" dir="ltr">
                <span className="text-[var(--secondary)]">☎</span>
                +20 123 456 7890
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h5 className="uppercase text-xs font-bold tracking-widest mb-6 text-[var(--secondary)]">
              Newsletter
            </h5>
            <p className="text-sm text-[var(--outline)] mb-4">{t("common.getNotified")}</p>
            <NewsletterInput />
          </div>
        </div>

        <div className="py-8 text-center bg-[var(--surface-container)]/-5">
          <p className="text-[var(--outline)] text-sm uppercase tracking-[0.2em]">
            © {new Date().getFullYear()} ComFab. {t("footer.allRightsReserved")}
          </p>
        </div>
      </div>
    </footer>
  );
}
