import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { AuthProvider } from "@/components/providers/AuthProvider";
import "./globals.css";

export const metadata: Metadata = {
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
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Noto+Sans+Arabic:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <AuthProvider>
          <NextIntlClientProvider messages={messages}>
            {children}
          </NextIntlClientProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

