import type { Metadata, Viewport } from "next";
import { Manrope, Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { AuthProvider } from "@/components/providers/AuthProvider";
import "./globals.css";

// ─── Self-hosted fonts via next/font (eliminates render-blocking CSS) ─────
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

// IBM Plex Sans Arabic — professional, high-clarity Arabic typeface
// designed for digital screens with superior legibility at all sizes.
const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

// ─── Viewport ─────────────────────────────────────────────────────────────
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#6c3fc2",
};

// ─── Metadata ─────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  // Product pictures can be paths on this site. Link previews need full addresses.
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "ComFab — ملابس طبية ضاغطة | Medical Compression Garments",
    template: "%s | ComFab",
  },
  description:
    "ComFab متخصصة في تصنيع الملابس الطبية الضاغطة عالية الجودة لعلاج الحروق، الجراحة التجميلية، شفط الدهون، دوالي الأوردة والمزيد. ComFab specializes in premium medical compression garments for burns, cosmetic surgery, liposuction, varicose veins and more.",
  keywords: [
    "medical compression garments",
    "burns treatment garments",
    "ملابس طبية ضاغطة",
    "ملابس علاج الحروق",
    "cosmetic surgery garments",
    "liposuction garments",
    "varicose veins stockings",
    "neck holders",
    "ComFab",
    "كومفاب",
  ],
  authors: [{ name: "ComFab" }],
  openGraph: {
    type: "website",
    locale: "ar_EG",
    alternateLocale: "en_US",
    siteName: "ComFab",
    title: "ComFab — Medical Compression Garments",
    description:
      "Premium medical compression garments for burns, cosmetic surgery, liposuction, varicose veins and more.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${ibmPlexSansArabic.variable}`}
    >
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        <AuthProvider>
          <NextIntlClientProvider messages={messages}>
              {children}
            </NextIntlClientProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
