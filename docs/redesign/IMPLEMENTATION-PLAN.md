# Implementation plan

Branch: `redesign/cinematic` (from `mazr-source`). Nothing here is deployed; the live site is untouched.

| Phase | Status |
|---|---|
| 1 Discovery docs | Done (this folder) |
| 2 Visual foundation | Partly: motion tokens added; palette/type reused from brand |
| 3 Hero prototype | **Done, tested locally**: ring scene, fly-through, pixel dissolve, fallbacks |
| 4 Full experience | Next: work chapter as large-format scroll sequence with masked reveals; project facts as editorial caption; about as kinetic type |
| 5 Creative enhancement | Next: image-mask transitions, optional looped video (see manifest), text line reveals |
| 6 QA | Next: Lighthouse, 5 viewports, keyboard/reduced-motion, console |
| 7 Refinement | After owner feedback on the hero |

## Decisions needed from the owner
1. Is the lime/cobalt/night palette right, or should the scene move toward the reference's warm orange?
2. Is a procedural ring acceptable as MAZR's signature object, or should a custom object/video be produced (manifest #1)?
3. Preview approval before anything goes to the live server.

## Rollback
`git switch mazr-source`. Live site is built from `mazr-source` and `main`, neither changed by this branch.
