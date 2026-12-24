import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, Facebook, Linkedin, Twitter } from "lucide-react";
import { NewsletterInput } from "@/components/molecules/NewsletterInput";

/**
 * Footer — Organism (Arabic / RTL)
 *
 * Full-Arabic 4-column footer with brand, links, contact, and newsletter.
 */
export function Footer() {
  return (
    <footer className="bg-[var(--surface-container-low)]" dir="rtl">
      <div className="container mx-auto px-4 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 py-16">
          {/* Brand */}
          <div className="space-y-5">
            <Link href="/" className="inline-block">
              <Image src="/Logo.png" alt="ComFab" width={72} height={72} />
            </Link>
            <p className="text-sm leading-relaxed text-[var(--outline)]">
              كومفاب — رائدة في الملابس الطبية الضاغطة المتخصصة لدعم رحلة تعافيك بأعلى معايير الجودة والراحة.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Facebook, label: "Facebook" },
                { icon: Linkedin, label: "LinkedIn" },
                { icon: Twitter, label: "Twitter" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="w-9 h-9 rounded-full bg-[var(--surface-container-highest)] flex items-center justify-center text-[var(--on-surface-variant)] hover:bg-[var(--primary)] hover:text-white transition-colors cursor-pointer"
                  aria-label={label}
                >
                  <Icon className="h-4 w-4" />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="uppercase text-xs font-bold tracking-widest mb-6 text-[var(--secondary)]">
              روابط سريعة
            </h5>
            <ul className="space-y-4 text-sm">
              {[
                { href: "/", label: "الرئيسية" },
                { href: "/products", label: "المنتجات" },
                { href: "/categories", label: "الأقسام" },
                { href: "/videos", label: "المقاطع التعليمية" },
                { href: "/success-stories", label: "قصص النجاح" },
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
              تواصل معنا
            </h5>
            <ul className="space-y-4 text-sm text-[var(--outline)]">
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[var(--secondary)] shrink-0" />
                <a href="mailto:info@comfab.com" className="hover:text-[var(--primary)] transition-colors">
                  info@comfab.com
                </a>
              </li>
              <li className="flex items-center gap-3" dir="ltr">
                <Phone className="h-4 w-4 text-[var(--secondary)] shrink-0" />
                +20 123 456 7890
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h5 className="uppercase text-xs font-bold tracking-widest mb-6 text-[var(--secondary)]">
              النشرة البريدية
            </h5>
            <p className="text-sm text-[var(--outline)] mb-4">
              اشترك ليصلك كل جديد من منتجاتنا ونصائحنا الطبية.
            </p>
            <NewsletterInput />
          </div>
        </div>

        <div className="py-8 border-t border-[var(--outline-variant)]/10 text-center">
          <p className="text-[var(--outline)] text-sm tracking-wide">
            © {new Date().getFullYear()} ComFab. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}
