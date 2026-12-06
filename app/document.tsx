import type { ReactNode } from "react";
import type { Locale } from "./content";
import "@fontsource-variable/vazirmatn";
import "@fontsource-variable/noto-naskh-arabic";
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource-variable/geist/wght.css";
import "./globals.css";

export function SiteDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <html lang={locale} dir={locale === "en" ? "ltr" : "rtl"}><body>{children}</body></html>;
}
