# MAZR motion system

## Tokens (`app/globals.css`, `:root`)
`--ease-cinema: cubic-bezier(.2,.7,.2,1)`, `--ease-in-out-soft: cubic-bezier(.45,0,.2,1)`, `--dur-fast 180ms`, `--dur-base 420ms`, `--dur-slow 900ms`, `--dur-scene 1400ms`.

## Primitives in use
- **Scroll scrub**: the hero stage is pinned (sticky) for 260svh (210svh on small screens). Progress `p = −stage.top / (stage.height − viewport)`, smoothed (`+= (p − s) × .14` per frame).
- **Letter scatter**: existing CSS `animation-timeline` on the four wordmark letters.
- **Camera travel**: shader camera z goes 3.5 → 0.45 with `p`; the ring rotates with time, pointer and scroll.
- **Pixel-mosaic dissolve**: from `p ≈ .55` block size grows to ~46 px with row-wise horizontal glitch; from `p ≈ .86` fades to night, matching the next chapter.
- **Pointer**: eased, ±1 range, desktop pointers only.
- **Film grain**: per-pixel noise in the shader.

## Technology choice
Raw WebGL, one fragment shader, ~7 KB, no Three.js/GSAP/Lenis. Reason: a single procedural object needs none of them. GSAP/Lenis/Three.js can be added when a scene needs timelines, smooth-scroll or real meshes; not before.

## Performance and fallbacks
- Render scale 0.85 (0.55 on ≤720 px or ≤4 cores), DPR capped at 1.5, 56 ray steps.
- Render loop only while the stage is visible and the tab is active.
- No WebGL, shader failure, context loss or `prefers-reduced-motion` → original CSS hero, unchanged.
- Canvas is `aria-hidden`; all text stays real HTML.

## Measurement plan (not yet run)
Lighthouse (LCP, CLS, INP) on the preview build at 1440×900 and 390×844; frame time via Performance panel while scrolling the hero. No targets are claimed until measured.
