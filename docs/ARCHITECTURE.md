# Architecture

The current GitHub main ed512c7 was cloned into a dedicated checkout and revised on local branch revision/quiet-journal-sudoku. No older ZIP supplied the active source. The static, dependency-free architecture is retained; Node builds/tests and Python serves/packages. All essential application assets are local.

legacy-v1.js is frozen compatibility for miniature puzzles and original schema rules. sudoku9.js implements deterministic, verified beginner classics. core.js owns schema 5, shared/local dates, mixed-format validation, legacy artwork reconstruction and independent clock palettes. app.js owns intentions, named focus/timestamps, journal, optional trackers, daily content/games and guarded local persistence. content.js and importers.js remain bundled. claude-v1.css is original; style.css adapts the journal and subdued clock light.

Personal JSON is in localStorage, not IndexedDB. Cache Storage contains application assets, not personal entries. The worker precaches sudoku9.js together with existing assets and waits for explicit activation; scoped hash caches preserve sibling applications. It never migrates/deletes personal data. Relative URLs support GitHub Pages subpaths. Root index.html redirects to dist, matching the existing deployment scope.

Schema 5 contains days, puzzles, legacyPuzzles, sourceArchives, gameResults, active and settings. Retired mood/energy/direction/rhythm/manualHue fields are preserved and validated. artVersion distinguishes existing historical artwork from new clock-only days. Recorded hour reconstructs a historical time palette; missing information is never invented. Actual current lighting ignores historic feelings and tracker quantities.

A single source generates dist/, standalone Glint.html and the preexisting isolated development mock. No social/backend code is loaded by the personal runtime. Packaging excludes .git, node_modules, test-results and browser-report. It verifies a fresh extracted build and reruns the automated suite. Development Playwright/Chromium is external to application dependencies.

## Woven revision

Version1.5.0-rc.1/data schema6 adds art.js, a pure original SVG engine with Node/browser exports and no runtime dependencies. It uses frozen date-seeded harmonic geometry and continuous seasonal/time palettes. New records carry woven-v1; previous art versions remain. app.js places an art plate beside controls on desktop and above them on mobile, rendering at ten-minute buckets instead of each timer tick. A bounded geometry cache and compact 20-path thumbnails keep History efficient. Sharing saves an HTML card assembled solely from art and bundled discovery, never the personal database. All assets build from the same source into dist/ and Glint.html, and art.js is precached by the scoped content-hash worker.


## Integrated atmosphere revision

Schema 7 and src/ambient.js add a frozen domain-warped painter without replacing the old src/art.js renderer. Existing Pages scope, storage key, timer model and reset policy remain unchanged. All build editions include the same new painter.
