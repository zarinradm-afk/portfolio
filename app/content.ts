export const languages = ["en", "fa", "ar"] as const;
export type Locale = (typeof languages)[number];

export const languageNames: Record<Locale, string> = {
  en: "English",
  fa: "فارسی",
  ar: "العربية",
};

export const copy = {
  en: {
    heroTitle: "Websites with a clear next step.",
    heroLead: "I design websites that help people find what matters and know where to go next.",
    designChoice: "Give each service its own page.",
    designWhy: "Visitors can go straight to property, banking, contracts, or family law. Each page gives its topic room to be explained.",
    portfolio: "Web design portfolio",
    designer: "Web designer",
    intro: "Intro",
    work: "Selected work",
    about: "About",
    workIntro: "Websites designed by mazr.",
    aboutText: "I design websites and share the decisions that shape them.",
    project: "Marzieh Azizi",
    role: "Web design",
    summary: "A website for a lawyer to present her services, publish articles, and make it easy to get in touch.",
    caseStudy: "View case study",
    live: "Visit the live website",
    structure: "Site structure",
    details: "The site has dedicated pages for property, banking, contracts, and family law. The legal blog gives readers another way to find topics and related services.",
    views: ["Home page", "Property law", "Banking law", "Family law"],
    back: "Back to portfolio",
    top: "Back to top",
    language: "Language",
    chapters: "Page chapters",
  },
  fa: {
    heroTitle: "وب‌سایت‌هایی با مسیر روشن",
    heroLead: "وب‌سایت‌هایی طراحی می‌کنم که پیدا کردن اطلاعات و برداشتن قدم بعدی را آسان‌تر می‌کنند.",
    designChoice: "هر خدمت، یک صفحهٔ جدا",
    designWhy: "مخاطب می‌تواند مستقیم به خدمات ملکی، بانکی، پیمانکاری یا خانواده برسد. هر صفحه هم فضای کافی برای توضیح موضوع خودش دارد.",
    portfolio: "پورتفولیوی طراحی وب",
    designer: "طراح وب",
    intro: "معرفی",
    work: "نمونه‌کارها",
    about: "درباره",
    workIntro: "گزیده‌ای از وب‌سایت‌هایی که با نام mazr طراحی کرده‌ام.",
    aboutText: "وب‌سایت طراحی می‌کنم و تصمیم‌هایی رو که به هر طرح شکل می‌دن، اینجا به اشتراک می‌ذارم.",
    project: "وب‌سایت مرضیه عزیزی",
    role: "طراحی وب‌سایت",
    summary: "وب‌سایتی برای معرفی خدمات حقوقی، انتشار مقالات و دسترسی به راه‌های ارتباطی.",
    caseStudy: "مشاهدهٔ پروژه",
    live: "مشاهدهٔ سایت زنده",
    structure: "ساختار سایت",
    details: "خدمات ملکی، بانکی، پیمانکاری و خانواده هر کدوم صفحهٔ جداگانه دارن. بخش مقالات حقوقی مسیر دیگه‌ای برای دسترسی به موضوعات و خدمات مرتبط فراهم می‌کنه.",
    views: ["صفحهٔ اصلی", "خدمات ملکی", "خدمات بانکی", "خدمات خانواده"],
    back: "بازگشت به پورتفولیو",
    top: "بالای صفحه",
    language: "زبان",
    chapters: "فصل‌های صفحه",
  },
  ar: {
    heroTitle: "مواقع تجعل الخطوة التالية واضحة",
    heroLead: "أصمّم مواقع تساعد الزوّار على العثور على ما يهمّهم ومعرفة الخطوة التالية.",
    designChoice: "صفحة مستقلة لكل خدمة",
    designWhy: "يمكن للزائر الوصول مباشرةً إلى خدمات العقارات أو المصارف أو العقود أو الأسرة. وتمنح كل صفحة موضوعها مساحة للشرح.",
    portfolio: "ملف أعمال تصميم الويب",
    designer: "تصميم الويب",
    intro: "المقدمة",
    work: "أعمال مختارة",
    about: "نبذة",
    workIntro: "مجموعة من المواقع التي صممتها باسم mazr.",
    aboutText: "أصمم المواقع وأشارك هنا القرارات التي شكّلت كل تصميم.",
    project: "موقع مرضية عزيزي",
    role: "تصميم الموقع",
    summary: "موقع لمحامية يعرض خدماتها القانونية ومقالاتها ويسهّل التواصل معها.",
    caseStudy: "عرض المشروع",
    live: "زيارة الموقع",
    structure: "بنية الموقع",
    details: "يضم الموقع صفحات مستقلة لقانون العقارات والمصارف والعقود والأسرة. وتتيح المدونة القانونية الوصول إلى الموضوعات والخدمات المرتبطة بها.",
    views: ["الصفحة الرئيسية", "قانون العقارات", "القانون المصرفي", "قانون الأسرة"],
    back: "العودة إلى ملف الأعمال",
    top: "العودة إلى الأعلى",
    language: "اللغة",
    chapters: "أقسام الصفحة",
  },
} satisfies Record<Locale, Record<string, string | string[]>>;

export const screenshots = [
  { id: "home-view", file: "azizi" },
  { id: "service-view", file: "azizi-property" },
  { id: "banking-view", file: "azizi-banking" },
  { id: "family-view", file: "azizi-family" },
];

export function pagePath(locale: Locale, project = false) {
  const prefix = locale === "en" ? "" : "/" + locale;
  return (process.env.NEXT_PUBLIC_BASE_PATH || "") + prefix + (project ? "/work/marzieh-azizi/" : "/");
}
