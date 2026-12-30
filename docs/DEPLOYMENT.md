# Distribution and maintenance

No service has been deployed or account created. The canonical directory is Glint/. Prior prototypes remain outside it. Node 20+ and Python 3 are sufficient for build/test/local serving; no runtime package installation is required.

    npm run build
    npm test
    npm run validate
    npm start

Open http://127.0.0.1:4175. The build cleans only its owned dist directory and generates dist/, Glint.html and examples/social-demo.html from the same source. Edit src/, rebuild and reload. Keep a backup before testing an existing origin's upgrade.

## Static publication, once approved

Complete QA.md browser/device gates first. Publish the entire dist/ atomically to an HTTPS static host such as a dedicated GitHub Pages path. Include .nojekyll, manifest, sw.js and every asset. Relative URLs support repository subpaths; worker scope follows its own directory. Never publish personal exports, credentials or privileged backend keys. Verify first cache installation, offline reopening and an update from the previous build at the intended origin.

The content-hash worker waits for explicit activation or old clients to close. Installation must obtain every precache asset before readiness. The worker never deletes or migrates personal storage. Interrupted publication/partial deployment can yield mismatched versions, so retain immutable release artifacts and publish complete builds. Keep legacy-v1.js: it preserves existing puzzle compatibility.

## Editions

| Capability | Hosted PWA | Glint.html |
| --- | --- | --- |
| Essential personal experience | Local, no backend | Bundled, no external resources |
| Offline | After completed initial cache | File contains essential assets |
| Worker/update management | HTTPS or localhost | Deliberately disabled even over HTTP |
| Installation | Browser/platform dependent | Not promised |
| Storage | Origin-bound, browser eviction possible | File URL behavior varies; renaming/moving can change storage |
| iOS | Safari/home screen is intended route | Files may open a nonexecuting preview |
| Data transfer | Explicit JSON export/restore | Same validated format |
| CSP | Self-hosted executable assets | Inline scripts, hosted CSP omitted |

Neither edition encrypts storage or synchronizes devices. Export frequently, especially from local files. Keep the same hosted origin when upgrading. Standalone files do not guarantee shared storage with hosted or renamed editions.

## Maintenance

Keep src/claude-v1.css frozen unless the selected visual foundation is intentionally revised. Change integration selectors in style.css carefully and compare rendered V1/canonical. Preserve schema migrations and original-byte recovery. Never reassign existing puzzle algorithms or content windows. The 91-entry library uses the future-effective policy documented in EDITORIAL.md; 274 further entries remain for a full year.

Browser tooling is development-only: install @playwright/test and playwright plus a supported Chromium runtime on the QA machine, then run npm run test:browser and npm run compare. CHROMIUM_PATH can select a genuine installed executable. GLINT_V1_REFERENCE points to extracted V1's pwa directory. Tests use isolated contexts/local servers. The current environment's missing browser/download 403 prevented this phase. Inspect screenshots rather than treating file creation as visual approval.

Optional connected mode is deferred. SOCIAL.md and proposed-backend.sql are an unprovisioned design, with deny-by-default write policy requiring trusted endpoints and integration/security testing before any launch. Provider deployment/accounts require explicit approval.

## Final refinement update

Current version: 1.2.0-rc.2, schema 4. All 90 automated tests pass. Serve the entire rebuilt dist directory without renaming its assets. Relative paths and /glint/ subpath HTTP resolution are checked; worker content fingerprint changed with the new assets. Existing same-origin personal storage remains at the original key. Schema-3 bytes are preserved in a separate recovery key before first persistence. Game records, local-time art and all essential resources are bundled into the same existing Glint.html edition. No extra application edition is introduced.

Do not call the remaining browser/device gates passed: Chromium is absent and its official download returned HTTP 403 during the final attempt. Static output is prepared for GitHub Pages, while real install/offline/update and final rendered-light verification remain outstanding. External publication still requires user authorization.

## Final packaging command

Run npm run release before handing off a release. It regenerates Glint.html and dist from the canonical source, runs the 90-test suite in both the canonical and a newly extracted project, and requires exact reproducibility of all generated files. It then verifies every final ZIP member and its standalone against the delivery copy. Publish the contents of Glint/dist/ from this verified ZIP only, after authorization and the remaining browser/device acceptance checks. The old unnumbered workspace archive is an earlier preserved prototype, not the release source. docs/RELEASE-CONSISTENCY.json and BUILD-INVENTORY.json identify the checked files.
