# Glint
A little brightness in your day. This is the single canonical application, version 1.2.0-rc.2 (data schema 4).

Claude V1 supplies the visual foundation: its original stylesheet is included byte for byte, with its icons, atmospheric palette, rounded surfaces, typography and narrow composition. Claude V2 contributes organization. The existing Codex RC2 engine supplies persistence, validation, timing, migrations and deterministic puzzles. This is an evolution of the selected design, not another competing prototype.

## Open and develop

Open Glint.html for the bundled standalone edition. Browser file storage varies; export backups regularly. On iPhone a downloaded HTML file may open as a preview. The hosted PWA is the intended mobile installation route.

With Node 20+ and Python 3, from this directory:

    npm run build
    npm test
    npm run validate
    npm start

Visit http://127.0.0.1:4175. No installation or runtime dependency is required. Edit src/ and rebuild. The build produces dist/ for static hosting, Glint.html, and examples/social-demo.html. Publish only after separate approval and real-browser acceptance checks.

## Included

Today, Daily and History; optional intentions, five hideable trackers, notes and timestamp-based focus; independent atmosphere dimensions and manual color; deterministic miniature Sudoku and 91 daily discoveries; local history, reviewed retention, versioned export/restore and guarded migrations; static PWA assets and self-contained HTML. Local-time lighting and optional bounded tracker textures complement the independent colors; Wordle and Krillion manual records can be enabled separately in Settings and revisited in History. No account or backend is needed.

Claude backups have a reviewed importer. Compatible fields transfer; ambiguous measurements and different puzzle formats remain in an exact, exportable source archive instead of being guessed. See docs/MIGRATION.md.

## Verification

90 automated tests pass, including ten years of daily Sudoku validity/uniqueness and import/recovery behavior. This is not a browser certification. Chromium was missing and its official download returned HTTP 403; visual comparison, installation, actual offline operation and device accessibility remain unverified. No screenshots are represented as captured. See docs/QA.md and previews/verification-status.json.

For a machine with Playwright and Chromium installed, npm run test:browser runs the browser suite. npm run compare compares the app with an extracted Claude V1 PWA at ../references/claude-v1/pwa; set GLINT_V1_REFERENCE to another location. Both operate only on local servers. Inspect screenshots manually.

Start with docs/REPORT.md for implemented, mocked and deferred work; docs/DESIGN.md for fidelity decisions; docs/DEPLOYMENT.md for release instructions. Optional social is an isolated in-memory demonstration, not a secure service. Original prototypes are preserved outside this canonical project.

## Reproduce the verified release

Run npm run release from this project. It writes Glint-project.zip and Glint.html to ../release-verified/, tests the canonical and extracted source, verifies a byte-identical extracted rebuild, and compares every packaged file. The ZIP contains this same source, Glint.html and the entire dist/ directory. docs/RELEASE-CONSISTENCY.json records hashes and verification results. A SHA256SUMS.txt is generated alongside the delivery files. Use this command to avoid packaging older prototypes by mistake. No network or publishing action is performed.
