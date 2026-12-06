"use client";

import Image from "next/image";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { copy, pagePath, screenshots, type Locale } from "./content";

const labels = {
  en: { gallery: "Project preview", previous: "Previous view", next: "Next view" },
  fa: { gallery: "پیش‌نمایش پروژه", previous: "نمای قبلی", next: "نمای بعدی" },
  ar: { gallery: "معاينة المشروع", previous: "العرض السابق", next: "العرض التالي" },
};

export function ProjectGallery({ locale }: { locale: Locale }) {
  const titleId = useId();
  const trackId = useId();
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const t = labels[locale];
  const rtl = locale !== "en";

  function updateActive() {
    const list = track.current;
    if (!list) return;
    const bounds = list.getBoundingClientRect();
    const edge = rtl ? bounds.right : bounds.left;
    let nearest = 0;
    let distance = Number.POSITIVE_INFINITY;
    Array.from(list.children).forEach((item, index) => {
      const itemBounds = item.getBoundingClientRect();
      const gap = Math.abs((rtl ? itemBounds.right : itemBounds.left) - edge);
      if (gap < distance) {
        nearest = index;
        distance = gap;
      }
    });
    setActive(nearest);
  }

  function goTo(index: number) {
    const list = track.current;
    const item = list?.children[index];
    if (!list || !item) return;
    const bounds = list.getBoundingClientRect();
    const target = item.getBoundingClientRect();
    list.scrollBy({
      left: rtl ? target.right - bounds.right : target.left - bounds.left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function onGalleryKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const step = (event.key === "ArrowRight") !== rtl ? 1 : -1;
    const target = active + step;
    if (target < 0 || target >= screenshots.length) return;
    event.preventDefault();
    goTo(target);
  }

  return (
    <section className="motion-gallery wrap" aria-labelledby={titleId}>
      <div className="motion-gallery-bar">
        <h4 id={titleId}>{t.gallery}</h4>
        <div className="motion-gallery-controls">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0}
            aria-label={t.previous} aria-controls={trackId}>{rtl ? "→" : "←"}</button>
          <span dir="ltr" aria-live="polite">{active + 1} / {screenshots.length}</span>
          <button type="button" onClick={() => goTo(active + 1)} disabled={active === screenshots.length - 1}
            aria-label={t.next} aria-controls={trackId}>{rtl ? "←" : "→"}</button>
        </div>
      </div>
      <ul className="motion-gallery-track" id={trackId} ref={track} tabIndex={0}
        aria-labelledby={titleId} onScroll={updateActive} onKeyDown={onGalleryKeyDown}>
        {screenshots.map(({ id, file }, index) => (
          <li key={id} data-gallery-active={active === index ? "" : undefined}>
            <a href={pagePath(locale, true) + "#" + id}>
              <Image src={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/assets/" + file + ".webp"}
                alt="" width={1440} height={950} loading="lazy" />
              <span>{copy[locale].views[index]} <span aria-hidden="true">↗</span></span>
            </a>
          </li>
        ))}
      </ul>
      <div className="motion-gallery-index" role="group" aria-labelledby={titleId}>
        {screenshots.map(({ id }, index) => (
          <button key={id} type="button" aria-controls={trackId}
            aria-current={active === index ? "true" : undefined} onClick={() => goTo(index)}>
            {copy[locale].views[index]}
          </button>
        ))}
      </div>
    </section>
  );
}
