import type { Metadata } from "next";
import { copy, languages, type Locale } from "./content";

export const heroCopy: Record<Locale, string> = {
  en: "I design websites and share the decisions behind them.",
  fa: "وب‌سایت طراحی می‌کنم و از تصمیم‌های پشت طراحی می‌گم.",
  ar: "أصمّم مواقع ويب وأشارك القرارات وراء تصميمها.",
};

const descriptions = {
  en: ["mazr is a web design portfolio. Explore selected work and the Marzieh Azizi website case study.", "How mazr designed Marzieh Azizi’s website for legal services and articles."],
  fa: ["وب‌سایت طراحی می‌کنم و از تصمیم‌های پشت طراحی می‌گم. mazr، شامل نمونه‌کارها و مطالعهٔ موردی وب‌سایت مرضیه عزیزی.", "مطالعهٔ موردی طراحی وب‌سایت خدمات حقوقی و مقاله‌های مرضیه عزیزی توسط mazr."],
  ar: ["ملف أعمال mazr في تصميم الويب، مع أعمال مختارة ودراسة حالة موقع مرضية عزيزي.", "دراسة حالة تصميم mazr لموقع مرضية عزيزي للخدمات والمقالات القانونية."],
};

export function portfolioMetadata(locale: Locale, project = false): Metadata {
  const url = (language: Locale) => "https://zarinradm-afk.github.io/portfolio/mazr"
    + (language === "en" ? "" : "/" + language)
    + (project ? "/work/marzieh-azizi/" : "/");
  return {
    title: project && locale === "en" ? "Marzieh Azizi — mazr" : "mazr — "
      + (project ? copy[locale].project : heroCopy[locale]),
    description: descriptions[locale][project ? 1 : 0],
    alternates: {
      canonical: url(locale),
      languages: { ...Object.fromEntries(languages.map(language => [language, url(language)])), "x-default": url("en") },
    },
  };
}
