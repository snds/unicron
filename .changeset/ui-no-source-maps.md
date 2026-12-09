---
"@unicron/ui": patch
---

The package no longer ships `.map` files. They pointed at `src/`, which the package doesn't
include, so every consumer's test run printed a "points to missing source files" warning per
module. `dist/` now holds JavaScript and `.d.ts` files only, as `docs/05-consuming.md` says.
`docs/05-consuming.md` also covers the `%2F` store-path error that Node-run tests (Vitest) hit
when `@unicron/ui` is installed from a release tarball, with the Vitest setting that avoids it.
