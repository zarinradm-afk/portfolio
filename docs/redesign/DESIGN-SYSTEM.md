# MAZR design system (cinematic direction)

## Palette (existing brand tokens, unchanged)
| Token | Value | Role |
|---|---|---|
| `--mazr-night` | `#091d25` | ground for the cinematic hero and work chapter |
| `--mazr-deep` | `#10245c` | deep blue fields |
| `--mazr-blue` | `#214bd1` | cobalt rim light, links |
| `--mazr-emerald` | `#12524b` | secondary field |
| `--mazr-mist` / `--mazr-ice` | `#dff5ed` / `#f1fcfa` | text on dark, wordmark |
| `--mazr-lime` | `#c3ff48` | single accent: key light, emphasis, primary action |

Rule: lime is the only warm/bright accent. In the hero shader it is the key light; everywhere else it marks the next action.

## Typography
Display: Bricolage Grotesque (EN), Vazirmatn (FA), Noto Naskh (AR). Fluid sizes via `clamp()`. The four-letter MAZR wordmark is the primary graphic element (about 39vw). Letter spacing stays negative for display, `normal` for RTL.

## Layout
Asymmetric, full-bleed chapters on a night ground, generous negative space, no card grids in the hero or work intro. One idea per viewport.

## Components touched by this phase
Hero (new `canvas.hero-scene` behind the wordmark), project facts row, one-row mobile header.

## Not done yet
Work chapter as large-format sequence, horizontal gallery, project transitions, page transitions.
