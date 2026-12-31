# Glint
A little brightness in your day. Version 1.4.0-rc.1, data schema 5.

Glint is a quiet, local-first journal for intentions, named focus sessions, reflection and small daily discoveries. Today places intentions and focus before an always-visible reflection. Sleep, water (mL) and caffeine (mg) are optional. Mood, energy, direction, rhythm and manual color controls are retired; existing records and backup compatibility are preserved.

The V1 typography, rounded surfaces and restrained navigation remain. Soft light evolves only with the local device clock. Sleep, substances, feelings and work never decide whether a day looks beautiful. Green completion stars remain independent. Older generative artwork can still be opened in History; new days use clock-based artwork.

Daily retains the bundled discovery and optional manual Wordle/Krillion records. Shared puzzles switch from 4×4 to beginner 9×9 Sudoku on the shared date January 2, 2027, at 03:30 America/Chicago (09:30 UTC that winter). Existing mini boards, including imported future-date records, remain intact. Every new puzzle is verified solvable by naked singles and therefore unique; no guessing is needed. There are 44 initial clues. See docs/SUDOKU.md.

## Develop and verify

Node 20+ and Python 3; no runtime packages or network APIs:

    npm run build
    npm test
    npm run validate
    npm start

The application is at http://127.0.0.1:4175. Edit src, then rebuild dist/ and the self-contained Glint.html. npm run release packages the canonical source, tests it, extracts it, rebuilds byte-identically and reruns the suite. It writes ../glint-revision-release/. Git metadata and development reports are excluded from the ZIP.

120 automated tests and 15 actual Chromium browser tests pass. Real-browser screenshots cover morning/noon/evening/night in light/dark at 390px and 1440px; layout also checks 320px and 768px. An original Claude V1 reference was recovered and rendered at equivalent viewports. Offline reopening and waiting-worker updates preserving personal data were tested in a real browser. Safari/Firefox/physical-device installation and assistive technology remain untested.

For browser QA, supply development-only Playwright/@playwright/test and a compatible Chromium installation. CHROMIUM_PATH chooses a binary, NODE_PATH can point to external QA modules. Run npm run test:browser. npm run audit:visual accepts GLINT_V1_REFERENCE pointing to original V1's pwa directory and GLINT_QA_NODE_MODULES for externally installed Playwright. No such package is loaded by the personal application.

## Existing Pages deployment

The repository root index.html forwards to ./dist/. Preserve that path, worker scope and origin for installed users. Publish the whole rebuilt repository through the existing root-based Pages configuration; do not upload only the standalone HTML. .nojekyll is retained. The live site is https://almutawakkil.github.io/glint/ (app at /glint/dist/).

This revision is prepared on the separate local branch revision/quiet-journal-sudoku from ed512c7. Publication is blocked: the connected GitHub API returned HTTP 403, Resource not accessible by integration, for branch creation; CLI has no authenticated account and the browser fallback is signed out. The currently published main is unchanged. See docs/REPORT.md for completed checks and limits. The user has authorized publication; repository write access is the missing capability, not approval.
