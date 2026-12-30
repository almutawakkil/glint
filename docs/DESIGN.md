# Visual system and interaction

Claude V1 is definitive. src/claude-v1.css is copied exactly from the supplied V1 stylesheet. Do not edit it casually or replace its palette with a new interpretation. src/style.css supplies integration selectors for the existing engineering components. Icons and the wordmark sparkle reuse V1 assets/geometry.

The composition retains V1's 520px shell, system typography, soft rounded panels, ivory/light and charcoal/dark surfaces, translucent atmospheric layers, border/shadow definitions, spacing scale and compact bottom navigation. The navigation is fixed at the bottom for reliable access; only Today, Daily and History are exposed. Essential faint text uses V1's more readable soft foreground token. Existing dialogue, puzzle and tracker functionality is adapted to these surfaces.

V2 informs organization rather than palette: greeting and diffuse Glint, intentions, daily discovery/puzzle, focus, remembered collapsed check-in, reflection. Circular history lights and a small puzzle marker let a puzzle-only day exist without inventing tracker data. There is no empty Friends tab. Long screens scroll; the primary interactions remain near the top.

The new Glint is an 88 by 78px diffuse mist/core, not a large opaque sphere. Three restrained points indicate independent completed intentions. The original background remains the visual atmosphere. Motion is decorative, paused when hidden, and suppressed under reduced-motion preferences. Keyboard controls and explicit labels supplement color. Numerical base text contrast checks cannot certify gradients, focus visibility or screen-reader usability; inspect the actual browser.

Acceptance: render V1 and canonical at matching 390px and 1440px dimensions in light/dark using scripts/compare-visuals.cjs. Compare background, hue harmony, typography, surfaces, proportions and depth. The reference application is available, but its supplied zip had no reference screenshots. The runner could not launch Chromium in this environment. Original CSS identity is strong evidence of reuse, not evidence that every composited layout matches.
