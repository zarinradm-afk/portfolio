import Image from "next/image";
import { ProjectGallery } from "./project-gallery";
import Script from "next/script";
import { contactEmail, copy, languageNames, languages, pagePath, screenshots, type Locale } from "./content";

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

function ProjectFacts({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <dl className="project-facts">
      <div><dt>{t.clientLabel}</dt><dd>{t.client}</dd></div>
      <div><dt>{t.myRoleLabel}</dt><dd>{t.myRole}</dd></div>
      <div><dt>{t.yearLabel}</dt><dd>{t.year}</dd></div>
    </dl>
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
      <Script src={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/scene.js"} strategy="afterInteractive" />
      <div className="reading-progress" aria-hidden="true" />
      <header className="site-masthead">
        <a className="mark" href="#intro" aria-label="mazr">mazr.</a>
        <nav className="masthead-chapters" aria-label={t.chapters}>
          <a href="#intro" aria-current="location">{t.intro}</a>
          <a href="#work">{t.work}</a>
          <a href="#about">{t.about}</a>
        </nav>
        <LanguageMenu locale={locale} />
      </header>
      <main>
        <section className="hero-stage" id="intro" data-chapter>
          <div className="hero">
            <canvas className="hero-scene" aria-hidden="true" />
            <div className="wordmark" aria-hidden="true">
              <div className="wordmark-row">{Array.from("MAZR").map(letter => <span key={letter}><b>{letter}</b></span>)}</div>
            </div>
            <div className="hero-work-title" aria-hidden="true">{t.work}</div>
            <div className="hero-statement">
              <p className="kicker"><bdi>mazr</bdi> / {t.designer}</p>
              <h1>
                {t.heroTitle}{" "}
                <a className="hero-anchor" href="#work">
                  {t.heroAccent}<span className="hero-anchor-arrow" aria-hidden="true" />
                </a>
              </h1>
              <p>{t.heroLead}</p>
            </div>
            <div className="hero-footer">
              <a className="jump" href="#work">{t.work} <span aria-hidden="true">↓</span></a>
              <a className="hero-contact" href={"mailto:" + contactEmail}>{t.startProject}</a>
            </div>
          </div>
        </section>
        <section className="work" id="work" aria-labelledby="work-title" data-chapter>
          <div className="work-opening">
            <div className="wrap work-heading">
              <h2 id="work-title">{t.work}</h2>
            </div>
          </div>
          <article className="featured-project" id="featured-project" aria-labelledby="featured-title">
            <header className="wrap featured-heading">
              <div><p className="kicker">{t.role}</p><h3 id="featured-title">{t.project}</h3></div>
              <p>{t.summary}</p>
            </header>
            <div className="wrap"><ProjectFacts locale={locale} /></div>
            <div className="wrap design-decision">
              <h4>{t.designChoice}</h4>
              <p>{t.designWhy}</p>
            </div>
            <ProjectGallery locale={locale} />
            <div className="wrap project-link"><a className="pill" href={project}>{t.caseStudy} ↗</a></div>
          </article>
        </section>
        <section className="about chapter-about" id="about" data-chapter>
          <div className="about-wordmark" aria-hidden="true">MAZR</div>
          <div className="wrap about-content">
            <h2>{t.about} <bdi>mazr</bdi></h2>
            <p>{t.aboutText}</p>
            <p className="about-note">{t.aboutNote}</p>
            <p className="about-note">{t.languagesNote}</p>
            <div className="about-contact">
              <a className="pill" href={"mailto:" + contactEmail}>{t.startProject}</a>
              <a className="about-email" dir="ltr" href={"mailto:" + contactEmail}>{contactEmail}</a>
            </div>
          </div>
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
          <ProjectFacts locale={locale} />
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
