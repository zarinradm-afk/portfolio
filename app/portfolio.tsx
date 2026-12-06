import Image from "next/image";
import { heroCopy } from "./metadata";
import Script from "next/script";
import { copy, languageNames, languages, pagePath, screenshots, type Locale } from "./content";

function LanguageMenu({ locale, project = false }: { locale: Locale; project?: boolean }) {
  return (
    <nav className="languages" aria-label={copy[locale].language}>
      {languages.map(language => (
        <a key={language} href={pagePath(language, project)} hrefLang={language}
          lang={language} dir={language === "en" ? "ltr" : "rtl"}
          aria-current={language === locale ? "page" : undefined}>{languageNames[language]}</a>
      ))}
    </nav>
  );
}

function Screenshot({ index, caption, priority = false }: { index: number; caption: string; priority?: boolean }) {
  return <Image src={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/assets/" + screenshots[index].file + ".webp"} width={1440} height={950}
    alt={caption} loading={priority ? "eager" : "lazy"} />;
}

export function Portfolio({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const project = pagePath(locale, true);
  return (
    <div className="home" id="top" data-portfolio>
      <Script src={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/scroll.js"} strategy="afterInteractive" />
      <Script src={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/hero.js"} strategy="afterInteractive" />
      <div className="reading-progress" aria-hidden="true" />
      <a className="portfolio-mark mark" href="#intro" aria-label={t.top}>mazr.</a>
      <nav className="chapter-menu" aria-label={t.chapters}>
        <a href="#intro" aria-current="location">/ {t.intro}</a>
        <a href="#work">/ {t.work}</a>
        <a href="#about">/ {t.about}</a>
      </nav>
      <main>
        <section className="hero-stage" id="intro" data-chapter>
          <div className="hero">
            <div className="wordmark" aria-hidden="true">
              <div className="wordmark-row">{Array.from("MAZR").map(letter => <span key={letter}>{letter}</span>)}</div>
              <div className="wordmark-row wordmark-row-secondary">{Array.from("DESIGN").map(letter => <span key={letter}>{letter}</span>)}</div>
            </div>
            <header className="hero-top">
              <a className="mark" href={pagePath(locale)}>mazr.</a>
              <LanguageMenu locale={locale} />
            </header>
            <div className="hero-footer">
              <h1><bdi>mazr</bdi> / {t.designer}</h1>
              <p>{heroCopy[locale]}</p>
              <a className="jump" href="#work"><span className="hero-project-preview" aria-hidden="true"><Screenshot index={0} caption="" priority /></span>{t.work} <span aria-hidden="true">↓</span></a>
            </div>
          </div>
        </section>
        <section className="work" id="work" aria-labelledby="work-title" data-chapter>
          <div className="work-opening">
            <div className="wrap work-heading">
              <div className="project-tags">
                {screenshots.map(({ id }, index) => <a key={id} href={project + "#" + id}>{t.views[index]}</a>)}
                <a href="#featured-project">{t.caseStudy}</a>
                <a href="#about">{t.about}</a>
              </div>
              <p>{t.workIntro}</p>
              <div className="work-title-scene">
                <h2 id="work-title">{t.work}</h2>
                <div className="project-collage">
                  {screenshots.map(({ id }, index) => (
                    <a key={id} href={project + "#" + id}><Screenshot index={index} caption={t.views[index] + " — " + t.project} /></a>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <article className="featured-project" id="featured-project" aria-labelledby="featured-title">
            <header className="wrap featured-heading">
              <div><p className="kicker">{t.role}</p><h3 id="featured-title">{t.project}</h3></div>
              <p>{t.summary}</p>
            </header>
            <div className="wrap project-editorial">
              {screenshots.slice(0, 2).map(({ id }, index) => (
                <figure className={"shot " + (index === 0 ? "shot-home" : "shot-service")} key={id}>
                  <a href={project + "#" + id}><Screenshot index={index} caption={t.views[index]} /></a>
                  <figcaption>{t.views[index]}</figcaption>
                </figure>
              ))}
            </div>
            <div className="wrap project-link"><a className="pill" href={project}>{t.caseStudy} ↗</a></div>
          </article>
        </section>
        <section className="about chapter-about" id="about" data-chapter>
          <div className="wrap"><h2>{t.about} <bdi>mazr</bdi></h2><p>{t.aboutText}</p></div>
        </section>
      </main>
      <footer className="bar wrap">
        <a className="mark" href="#intro">mazr.</a>
        <LanguageMenu locale={locale} />
        <a href="#intro">{t.top} ↑</a>
      </footer>
    </div>
  );
}

export function CaseStudy({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <div className="case">
      <header className="bar wrap">
        <a className="mark" href={pagePath(locale)}>mazr.</a>
        <LanguageMenu locale={locale} project />
        <a href={pagePath(locale) + "#work"}>{t.back} ↗</a>
      </header>
      <main>
        <section className="case-intro wrap">
          <p className="kicker">{t.role} / <bdi>mazr</bdi></p>
          <h1>{t.project}</h1>
          <p>{t.summary}</p>
          <a className="pill" href="https://marziehazizi.ir/">{t.live} ↗</a>
        </section>
        {screenshots.map(({ id }, index) => (
          <figure className="case-media wrap shot" id={id} key={id}>
            <Screenshot index={index} caption={t.views[index]} priority={index === 0} />
            <figcaption>{t.views[index]}</figcaption>
          </figure>
        ))}
        <section className="about wrap"><h2>{t.structure}</h2><p>{t.details}</p></section>
      </main>
      <footer className="bar wrap"><a className="mark" href={pagePath(locale)}>mazr.</a><a href={pagePath(locale) + "#work"}>{t.back} ↗</a></footer>
    </div>
  );
}
