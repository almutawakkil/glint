# Verification and remaining acceptance

## Executed

90 Node automated tests pass with no failures/skips. See TEST-RESULTS.txt and CONTENT-VALIDATION.txt. Baseline RC2: 62 passes before integration. Reference V1/V2 harnesses: 37/18 separate assertions. Coverage includes puzzle uniqueness across 3,653 dates, deterministic selection, date reset/DST/travel, atmosphere neutrality/mixed states, persistent completion unaffected by unfinished additions, intention handlers/undo/edit, tracker validation/units, timestamp focus, import/export/migrations, retention, source archives, 1,000-day history roundtrip and distribution/cache structure. The DOM harness exercises handlers but does not emulate layout or a real browser.

Source-level visual checks assert exact V1 CSS identity, retained token definitions and base foreground contrast. HTTP checks exercise actual local static resources only. Neither proves composited contrast, rendering, offline caching or installation.

## Browser attempt and release gates

The local side-by-side runner attempted Chromium and failed before rendering because its executable was missing. Official Playwright Chromium download returned HTTP 403. previews/verification-status.json records no screenshots. The supplied archives contain reference source but no reference screenshots. Browser tests are prepared, not passed. Do not mark the release visually certified or cross-platform production-accepted.

On a machine with Chromium/Playwright, build then run npm run test:browser. For reference comparison run npm run compare with GLINT_V1_REFERENCE set to extracted V1's pwa directory. Inspect equivalent 390/1440 light/dark screenshots side by side. Also inspect 320/768 widths, zoom, long intentions and dialogs. Confirm background depth, palette, rounded cards, type hierarchy and narrow-shell proportions remain recognizably V1.

Manually verify keyboard focus/order, modal escape, puzzle keyboard controls, labels, VoiceOver/NVDA, contrast over mixed gradients and reduced motion. Test Safari/iPhone/iPad, Android Chrome, desktop Firefox/Chromium, installed windows, first install, complete precache, offline reopen, interrupted update and explicit worker activation. Suspend/close/sleep and reopen a running/paused timer; correct/discard abandoned elapsed time. Try denied/quota-exhausted storage, file renaming and malformed restore. These are pending, not implied by automated source tests.

## Usability audit scenarios

| Scenario | Implemented behavior | Remaining observed acceptance |
| --- | --- | --- |
| Thirty-second morning | Quick intention and discovery on Today | Time a real touch visit |
| Recreational visit | Daily puzzle works with no personal entry | Judge challenge/enjoyment with users |
| Demanding day | Low energy and completed work remain independent; sleep never diagnoses mood | Inspect mixed atmosphere visually |
| Evening | Completion, undo, winding down and history | Inspect transitions with reduced motion |
| Return after absence | Normal welcome, no streak/penalty | Real browser reopening |
| Offline | Bundled assets and cache worker | Actual offline launch/install/update |
| Future social | Isolated two-person in-memory demo and permission tests | No live backend or security certification |

The philosophical audit supports a short, optional, private ritual in implementation. Enjoyment and beauty still require human visual acceptance. Resolve those gates before public deployment.

## Final refinement audit

90 total automated tests pass; previous 77 tests remain plus 13 targeted final-refinement tests. Additional prepared browser cases exercise local-clock lighting, visible energy differences, reduced motion and manual game recording/history/removal. These are not counted as executed. User approval covers the prior canonical visual foundation; actual rendered verification of the final light is pending.

Final HTTP-CHECK.txt tests both / and /glint/ static paths with exact byte comparisons. Distribution tests execute worker install/fetch/activation in a controlled harness, including failed precache and preserving sibling caches. They do not certify actual offline browser execution. GitHub Pages packaging passes these structural/functional checks; complete the real-browser gates before describing cross-platform public-release acceptance as finished.

## Final packaging pass

90/90 tests passed from the canonical source and 90/90 passed from a fresh extraction. The extracted-source build reproduced Glint.html, dist/ and the isolated demo byte for byte. Every final ZIP file was compared against canonical bytes, and the delivered standalone was compared with the one inside the ZIP. Root/subpath HTTP checks were repeated. These checks prevent an old archive from being paired with a newer standalone, but do not remove the documented browser/device limitations. See RELEASE-CONSISTENCY.json and EXTRACTED-TEST-RESULTS.txt.
