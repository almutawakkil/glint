# Glint
A little brightness in your day. Version 1.5.0-rc.1 · data schema 6.

Glint combines a daily work of original mathematical art with intentions, named focus, reflection and optional sleep/water/caffeine records. The desktop layout gives the artwork room beside the useful controls; mobile puts it above them. No mood, energy, rhythm, direction, art-editor or manual-color controls are added. Green intention stars and the live browser-tab focus timer remain.

## Woven light

The preserved flow-engraving, parametric-silk and interference studies were rendered and compared. The selected composition uses crisp, coupled harmonic engraving: 128 individually drawn curves, coordinate warps and a harmonious five-color field. Date-seeded geometry varies independently of time-of-day color; gradual seasonal palettes favor sapphire/violet, jade/rose, coral/turquoise and plum/copper. Night remains luminous. There is no blur, WebGL loop or runtime image/model service. Artwork is equally complete without personal entries. Personal measurements never change the composition or get included in a saved card.

Recorded new days carry woven-v1; earlier clock-v1 and legacy artwork remain reconstructible in History. Daily geometry is viewport-independent; SVG gives crisp rendering at different resolutions. A small Save art & discovery action downloads an offline HTML card without intentions, notes, trackers, sessions or game results. It is a portable HTML card, not a PNG or social integration.

Daily retains the existing beginner 9×9 Sudoku and all miniature/UTC archives. The finite library has 111 entries: original amusements, fiction, questions, mathematical/language curiosities and 16 sourced facts. A future-effective interleaved schedule starts January 5, 2027 at the existing Chicago reset; earlier assignments remain unchanged. No daily AI or API is needed.

## Build and verify

Node 20+ and Python 3, no runtime packages:

    npm run build
    npm test
    npm run validate
    npm start

Serve http://127.0.0.1:4175. The same source builds dist/ and standalone Glint.html. npm run release runs tests, makes a clean extraction, rebuilds byte-identically and reruns the suite. It excludes Git metadata and transient QA reports.

127 automated tests and 18 actual Chromium browser tests pass. The final visual audit covers 64 season/time/light-dark/mobile-desktop combinations plus 2560px/DPR2. Real offline reopen, worker updates, focus timing, restore, historical artwork and private-safe card export pass. Native Safari/Firefox, physical-device installation/battery and screen-reader certification remain untested. See docs/REPORT.md and previews/art/final-audit.json.

Browser tools are development-only, installed outside the project. Supply Playwright/@playwright/test and CHROMIUM_PATH for npm run test:browser. Art research sources and formulas are documented in docs/ART-ENGINE.md. Original studies remain in experiments/ and are not an app editor.

## Distribution

Existing Pages entry: https://almutawakkil.github.io/glint/ → /glint/dist/. Keep root index.html, .nojekyll and the entire dist/ together. Existing worker scope/origin and localStorage key remain unchanged. Deployment status and exact published commit are recorded in the revision PR/Actions; the bundled report records pre-merge verification. Standalone file storage/iOS previews differ from hosted installation; export JSON backups regularly.
