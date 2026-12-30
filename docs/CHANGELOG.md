# Final polish 1.3.0-rc.2

- Removed `.atmosphere__grain` entirely (the repeating 3px radial-gradient dot texture); the wallpaper is now smooth at any zoom level, with no replacement texture added.
- Restored small green "★" accomplishment stars next to the completed-intentions caption (capped at 5, matching the ribbon cap), alongside the existing full-canvas ribbon response; wording changed to "N intentions completed" (no comma).
- Gave the bottom tab bar rounded top corners and a softer, slightly more translucent background so it reads as floating over the wallpaper rather than a hard-edged bar across it; placement and functionality unchanged.
- No other product or architectural changes. Suite remains 110 tests (109 passing, same pre-existing harness-only failure).

# Generative wallpaper and personal-tracking refinement 1.3.0-rc.1

- Replaced the gradient-wash atmosphere with a deterministic generative-wallpaper composition: `core.js#composition()` seeds 5 organic "blobs" from the calendar date and one persistent "ribbon" per completed intention (capped at 5), reconstructed purely from stored day data — no image or extra seed is stored.
- Removed `.atmosphere__aurora`; added `.art-layer`/`.art-blob`/`.art-ribbon` rendering, driven by `app.js#artworkMarkup()`/`atmStyle()`/`lightStyle()`.
- Fixed a light-mode blend-mode bug (`soft-light` nearly invisible against a light background) in `.atmosphere__horizon` and the History day-artwork panel, switching light theme to `multiply` while keeping `soft-light` for dark theme — found only by comparing real screenshots across the day, not by inspecting coefficients.
- Moved Daily Discovery and the Mini Sudoku puzzle off Today entirely onto the Daily tab; Daily now shows a "✓ Solved" badge once today's puzzle is done.
- Today is now built only around personal tracking (intentions, focus, check-in, optional trackers, reflection); direction/rhythm/manual color moved into a de-emphasized inline "More ways to shape today's colors" control, no longer a separate modal.
- Focus sessions can optionally be named, or linked to one of today's unfinished intentions as their subject (`session.intentionId`/`active.intentionId`) without auto-completing it.
- Added a live focus timer in the browser tab title (`MM:SS · Name — Glint`), computed from the session's authoritative start timestamp on an unthrottled interval so it stays correct through background-tab throttling; a `settings.titleName` toggle can hide the specific session name.
- History day-tiles now render a miniature reconstruction of each day's own composition; selecting a day shows a larger artwork panel alongside intentions, focus sessions, trackers and the day's note.
- New `day.hour` field (stamped on every edit) lets a day's time-of-day lighting be reconstructed later without guessing or recoloring history to today's clock.
- Added `tests/composition.test.cjs` and `tests/focus-and-title.test.cjs`; rewrote `tests/living-atmosphere.test.cjs` for the new architecture. Suite is now 110 tests (109 passing; the one pre-existing harness-only failure is unchanged and documented).

# Living atmosphere refinement 1.2.0-rc.3

- Removed the corner "Glint" light entirely; the full canvas (`#ambient`) now carries the day's atmosphere through three new layers (`.atmosphere__aurora`, `.atmosphere__horizon`, `.atmosphere__grain`), reading the same existing hue/energy/time-of-day values.
- Widened energy and time-of-day coefficients in `src/core.js` so Low/Steady/Bright and morning/evening are clearly, immediately distinguishable, not just numerically different.
- Moved progress-lights (completed-intention marks) into the normal hero flow instead of a floating corner box; added a legible "✓ Solved" text badge for puzzle completion (color is never the only cue).
- Gave History day-tiles a richer three-wash color blend so a month view reads as visibly different days, with no streaks, scores or rankings.
- Corrected the test-count claim in docs/REPORT.md (89/90, not 90/90, on the inherited suite) and documented the one pre-existing harness-only failure. Suite is now 97 tests (96 passing) after adding `tests/living-atmosphere.test.cjs`.
- Verified in an actual Chromium browser via Playwright (previously unverified): empty/neutral, Low+Heavy, Bright+Excited, dark mode, completion bloom, puzzle-solved badge and a seeded History month were each screenshotted and reviewed.
- `claude-v1.css` untouched; all changes are additive in `src/style.css`, `src/app.js` and `src/index.html`.

# Final refinement 1.2.0-rc.2

- Preserved the approved V1 visual foundation, compact light position and original puzzle engine.
- Defined the luminous core and integrated sparkles; added smooth device-local time lighting.
- Made energy more perceptible; added fixed optional water/caffeine textures and distinct puzzle sparkle.
- Kept manual colors and persistent intention recognition independent.
- Added optional local Wordle/Krillion result entry, edit/remove and History records using existing recreational vocabulary.
- Introduced guarded schema-4 migration and exact original schema-3 recovery.
- All 90 automated tests pass; GitHub Pages paths/cache/update/data-preservation checks pass structurally and in worker simulation.
- Browser rendering remains blocked by missing Chromium/download HTTP 403. No external publication.

# Prior canonical convergence 1.2.0-rc.1

- Converged RC2 engineering and Claude V2 organization into Claude V1's exact visual foundation.
- Retained V1 stylesheet/icons, atmospheric panels and compact navigation; added a small diffuse light.
- Added reviewed Claude V1/V2 imports with exact local source archives, schema-3 migration and original-byte recovery.
- Preserved puzzle/reset/timer algorithms and private local data boundaries.
- Expanded editorial library to 91 entries with a future-effective schedule and proof-bearing explanations.
- Added fidelity/integration/import tests: 77 passes versus RC2 baseline 62.
- Kept social demonstration isolated and clearly fictional; no backend provisioned.
- Browser rendering/installation/offline execution remain acceptance gates due to missing Chromium/download HTTP 403.
