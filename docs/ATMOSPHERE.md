# Atmosphere and voice

Glint describes chosen inputs. It does not infer health, emotional diagnoses, effort or success from a number.

## Independent dimensions

| Input | Visual expression | Missing input |
| --- | --- | --- |
| Direction | Primary hue: fresh/peach, ambitious/amber, curious/lavender | Rhythm may supply the primary hue |
| Rhythm/activity | Focus/blue, slow/sage, moment/neutral, recovery/rest/blue, winding/lavender; focus/busy permit very slow wash drift | No activity animation |
| Reported mood | Secondary hue: content/sage, hopeful/peach, quiet/blue, heavy/lavender | Neutral secondary wash |
| Reported energy | Luminosity 0.55/1/1.55, saturation 0.5/0.95/1.5, core softness 5/1.8/0.5px, slow drift 60/36/18s | Balanced beautiful neutral light |
| Completed intentions | Inline progress-lights in the hero flow, with a 900ms bloom on completion | No completion glow |
| Sleep and focus hours | No automatic atmosphere interpretation | Nothing inferred |
| Water, if visible | Fixed translucent highlight when any positive mL is recorded | No added texture |
| Caffeine, if visible | Fixed faint diagonal light texture when any positive mg is recorded | No added texture |
| Glint puzzle completion | A legible "✓ Solved" text badge next to the puzzle link; never changes intention recognition | No completion accent |

An explicit manual color overrides the automatic primary hue and persists through tracker/completion changes. Otherwise direction, if chosen, determines the primary hue; otherwise rhythm can provide it. Rhythm independently controls whether motion is allowed. Choosing ambitious and slow is valid: amber direction with stillness. Content mood and low energy add their own shade and softer saturation.

Low energy does not switch the headline to “tired,” dim the text, remove accomplishment or imply anything about sleep. Labels such as Recovering are chosen by the user, never diagnosed.

The low-amplitude saturation/brightness filter applies only to the background wash. Progress light sits on a separate layer, unaffected by energy.

## Persistent accomplishment

Recognition depends on the absolute number completed, never done/total.

For zero completions intensity is 0. At the first completion it is 0.56. Additional completions increase it with a diminishing exponential, capped at 0.70. Adding any number of unfinished intentions leaves it unchanged. Undoing a completion intentionally reverses its recognition.

This bounded visual value is not a productivity or wellbeing score. It is not displayed as a percentage, used for rankings, or connected to focus hours. The UI always uses three decorative lights rather than issuing a new collectible for each task.

Completing an intention also triggers a restrained 900 ms bloom, a checked control, an independent completion caption and a short undo message. Reduced motion disables the animation while retaining every persistent cue. Rest may be an intention.

## Stable emotional voice

Messages are bundled original text, selected deterministically by personal date and context. They do not change randomly on render, timer ticks or tracker updates.

Priority: actual completed intentions; explicitly winding down; a quieter self-reported mood/rhythm; selected direction; open-day welcome. Energy, sleep, caffeine, focus duration and unfinished-list length never generate a negative qualification.

A person with low energy who completes something receives the same standalone accomplishment message as someone with bright energy. No “but,” fatigue disclaimer or demand to do more is appended.

The collapsed “About this light” explains the mapping and states only the actual chosen dimensions. Missing fields are neutral, not insufficient performance.

## Generative wallpaper (current design)

The earlier design (and, before that, an even earlier corner "Glint" object)
treated atmosphere as a conventional gradient wash: a background color that
shifted, but read as little more than an off-white canvas with faint
colored patches. That is gone. The atmosphere is now a small generative
artwork — soft organic forms and ribbons of light, composed deterministically
from the day's own data, in the spirit of abstract wallpaper art rather than
a UI gradient.

The pure function `composition(day, key, hour, trackers, complete)` in
`core.js` returns everything needed to draw the day: five seeded "blobs"
(organic translucent shapes, positioned, sized and rotated by a seed derived
only from the calendar date — `rng(dateIndex(key))`), plus one "ribbon" of
light per completed intention (capped at five), plus the existing `lighting`
and `atmosphere` values (hue, energy, brightness, progress, words). Nothing
about the artwork is random at render time: the same stored day, key and
hour always reconstruct the same picture, so a day's artwork can be rebuilt
from its data alone — no image, and no separate "seed" field, is stored.
`day.hour` (the local hour at last edit, stamped by `setDay()`) is the one
new field that exists purely so a day's lighting can be reconstructed later
without guessing.

`app.js`'s `artworkMarkup()` turns that data into absolutely-positioned
`<i class="art-blob">`/`<i class="art-ribbon">` elements inside `.art-layer`;
`atmStyle()`/`lightStyle()` set the CSS custom properties (hue, energy,
brightness, warmth, depth, luminosity, softness, drift speed) that the blob
and ribbon CSS read. `#ambient` now carries, in order: `.atmosphere__glow`
(the original soft base warmth), `.atmosphere__horizon` (the time-of-day
band), `.art-layer` (the generative artwork itself), and `.atmosphere__grain`
(a faint texture). Blobs drift slowly only when energy/motion allow it and
`prefers-reduced-motion` is not set; the composition is intentionally just
as attractive with motion off, since "beautiful composition is essential,
animation is optional."

Each visual dimension stays distinct rather than converging on "more
sparkles": time of day changes the horizon band and overall light/depth;
mood/energy change hue, luminosity and saturation; completed intentions add
persistent ribbons (never removed by adding an unfinished intention, never
counted as a score); water/caffeine add fixed translucent texture only when
recorded; puzzle completion is a text badge, not an atmosphere change
(it lives on the Daily tab now, not Today).

A light-mode rendering bug was found and fixed during visual verification:
`.atmosphere__horizon`'s `mix-blend-mode:soft-light` barely affects a
near-white background, so morning/midday/evening/night looked almost
identical in light theme even though the underlying `daylight()` coefficients
already differed correctly (dark theme showed the difference clearly, since
soft-light is far more visible against dark colors). The light-theme horizon
now uses `mix-blend-mode:multiply` with stronger gradient coefficients
instead, while dark theme keeps the original `soft-light` look. The same
blend-mode issue affected the larger History day-artwork panel and was fixed
the same way. This is the kind of problem automated coefficient tests cannot
catch — only looking at the rendered page surfaces it.

Progress-lights and the small upper-right "Glint" object are both gone.
Completing an intention plays a restrained 900ms heading bloom and adds one
persistent ribbon to the composition; reduced motion disables the animation
while keeping the ribbon.

## Today, Daily and focus

Today is now built only around personal tracking: date/atmosphere, today's
intentions, focus, check-in (mood/energy, with direction/rhythm/manual color
tucked into a de-emphasized "More ways to shape today's colors" `<details>`),
optional trackers, and reflection. Daily Discovery and the Mini Sudoku puzzle
moved entirely to the Daily tab, which shows a "✓ Solved" badge on its own
heading once today's puzzle is done, without pressuring a repeat visit.

Starting a focus session can optionally name it, or pick one of today's
unfinished intentions as its subject (`db.active.intentionId` /
`session.intentionId`) — this links the session to the intention without
marking it done; the user still decides when something is actually
accomplished. While a session is running, the browser tab title shows live
elapsed time and the session's name (e.g. `24:18 · Study — Glint`), driven by
an unthrottled one-second interval that always recomputes from the session's
stored start timestamp (`G.elapsed`), never from accumulated ticks, so the
displayed time is correct even after a backgrounded tab is throttled or
suspended and then revisited. A setting (`settings.titleName`) lets the
specific session name be hidden from the tab title, showing generic "Focus"
instead.

## History as a personal artistic diary

Each recorded day's tile (`.day-tile.recorded`) now renders a miniature
`.art-layer` of its own blobs (no ribbons, for legibility at that size)
behind the day number, reconstructed from the day's stored mood/energy/
direction/manualHue/completed count and stored hour — so a month reads as a
collection of visibly distinct days, not a row of near-identical dots.
Selecting a day shows a larger `.day-artwork` panel with the full
composition (blobs and ribbons), plus intentions, focus sessions, tracked
values and the day's note. Days with no entries show "No personal entries."
neutrally — never as a missed or failed day — and render no artwork panel,
since there is nothing stored to reconstruct.

## Verification and limit

Automated checks (`node --test tests/*.test.cjs`, 110 tests) cover
determinism of `composition()` (same inputs reconstruct identically,
different date keys differ, always exactly 5 blobs, ribbons capped at 5 and
unaffected by unfinished intentions, no score/percent/rank field anywhere),
named focus sessions and intention-linking without auto-completion, the live
browser-tab title (including restoring the original title and the
`titleName` setting), and the Today/Daily split (Discovery and the puzzle
badge absent from Today, present on Daily). One pre-existing test
(`tests/app.test.cjs`, "midnight saves previous note...") fails independently
of this work — see `docs/REPORT.md` for the root cause; it is a known test
harness limitation, not a product defect.

This round was verified with actual Chromium rendering (Playwright): empty
morning, bright/ambitious morning, calm and low-energy afternoon, several
completed intentions, a completed focus session, recorded trackers, evening,
night, light and dark themes, desktop and mobile widths, and a History month
with five visibly different recorded days plus a detail-view artwork panel
were each screenshotted and visually compared, not just computed.
