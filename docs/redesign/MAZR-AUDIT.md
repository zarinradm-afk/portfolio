# MAZR audit (2026-12-15)

## Stack
- Next.js 16 (App Router, `output: "export"`, `trailingSlash`, `basePath` via `NEXT_PUBLIC_BASE_PATH`), React 19, TypeScript 5.9, ESLint 9.
- No animation libraries. Motion is plain CSS (`animation-timeline: view()` scroll timelines, `@supports` guarded) plus two tiny vanilla scripts in `public/` (`hero.js` pointer reaction, `scroll.js` chapter/progress).
- Fonts: Bricolage Grotesque, Geist (EN), Vazirmatn (FA), Noto Naskh Arabic (AR) via `@fontsource-variable`.
- Deploy: `main` holds the built static output under `mazr/`; `mazr-source` holds the source. Live copy is served by nginx from `/var/www/mazr-ip/portfolio/mazr` on the user's server. This redesign branch does not change either.

## Routes
`/`, `/fa/`, `/ar/` (home) and `/work/marzieh-azizi/`, `/fa/work/marzieh-azizi/`, `/ar/work/marzieh-azizi/` (case study). Languages EN / FA / AR, RTL for FA and AR. All preserved.

## Content (authentic, preserved)
One project: Marzieh Azizi's law-office website (client, role, year facts; four real screenshots; services/banking/family/home views). About copy and the contact e-mail are the owner's. No clients, awards or testimonials exist and none are added.

## Findings
- `app/globals.css` is ~1,400 lines of layered patches (many later rules override earlier ones). Works, but is fragile. The redesign appends a clearly marked block instead of rewriting it.
- The existing hero is already pinned and scroll-driven (CSS view timeline scatters the four letters). This is the natural hook for the cinematic scene.
- Hero was a light blue-to-mist gradient; the following chapter is dark. The transition was a hard colour change.
- Mobile: header was two rows (fixed in the previous pass).
- No `og:image`; structured data absent. Metadata and `hreflang` alternates are present.
- Performance not yet measured on the live site (see MOTION-SYSTEM.md for the measurement plan).
