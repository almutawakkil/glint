# Glint
A little brightness in your day. Version 1.5.1-rc.1 · data schema 7.

A centered, private daily companion: intentions and green completion stars, named focus with a live browser-tab timer, reflection, optional sleep/water/caffeine records, a personal journal, daily discovery and optional recreation. No accounts, telemetry, backend, mood/energy/direction controls or atmosphere editor.

## Integrated atmosphere

The compact layout of production 41e3e22 is restored. The split-screen art exhibit is removed. A deterministic domain-warped color field now fills the page behind translucent V1 surfaces. Date-seeded geometry and color families provide daily identity; smooth seasonal interpolation and local-clock lighting evolve independently of Chicago's shared-content reset. Daylight is welcoming; night retains luminous indigo, violet and other rich colors. Time-aware greetings and twelve restrained winter light particles add warmth. Reduced motion stops the snowfall; hidden pages pause it. No per-frame artwork calculation runs.

New journal days use ambient-v1. Existing woven-v1, clock-v1 and legacy artwork remain reproducible. Schema 6 backups migrate without removing any record; the exact source is retained locally at glint.personal.v1.pre-ambient before the first successful write. Earlier recovery copies remain. Private measurements never determine whether the artwork is beautiful.

Daily keeps the verified beginner 9×9 Sudoku, all miniature/UTC archives, optional Wordle/Krillion records and 111 bundled discoveries. The established 3:30 AM America/Chicago reset and January 5 content transition are unchanged. A quiet Daily action saves an offline discovery/atmosphere HTML card, containing no private entries. Today has no art exhibit or sharing control.

## Build and verify

Node 20+ and Python 3; no runtime packages:

    npm run build
    npm test
    npm run validate
    npm start

The same canonical source builds dist/ and standalone Glint.html. npm run release tests, packages, extracts and rebuilds the source to check byte-identical output. Playwright is a development-only tool; supply @playwright/test and CHROMIUM_PATH for npm run test:browser.

134 automated tests and 20 actual Chromium browser tests pass, including a clean extracted release rebuild. See docs/REPORT.md, docs/TEST-RESULTS.txt, docs/BROWSER-TEST-RESULTS.txt and previews/integrated/ for actual verification and limitations. Earlier experiments and the original three mathematical studies remain preserved.

## Distribution

https://almutawakkil.github.io/glint/ opens /glint/dist/. Preserve root index.html, .nojekyll and all dist/ assets. Worker scope, origin and personal storage key are unchanged. Updates wait for explicit Save & update. Standalone local-file storage differs across browsers; keep exported JSON backups. No external fonts or runtime services are required. The final deployed commit and live verification are recorded in the release PR/Actions.
