import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();

  // The shop is in Arabic only: the pages are written in Arabic and nothing
  // reads the English catalogue yet. So the browser's language is ignored on
  // purpose. Following it marked every Arabic page as `lang="en" dir="ltr"` for
  // anyone with an English browser, which lays the text out backwards and makes
  // screen readers read Arabic with an English voice.
  //
  // The cookie is the switch for whoever adds English. Nothing sets it today.
  const cookieLocale = cookieStore.get("locale")?.value as Locale | undefined;
  const locale =
    cookieLocale && locales.includes(cookieLocale) ? cookieLocale : defaultLocale;

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
