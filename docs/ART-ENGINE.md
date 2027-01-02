> Archived woven-v1 design. This renderer remains frozen for History. The active integrated atmosphere is documented in [INTEGRATED-ATMOSPHERE.md](INTEGRATED-ATMOSPHERE.md).

# Woven light v1 — mathematical design

## Studies and selection

The three existing studies remain unchanged in experiments/mathematical-studies.html. They were rendered together (previews/art/original-studies.png). Flow engraving offered a strong continuous landscape; closed parametric silk had attractive filament depth but looked too much like a self-contained geometric ribbon; interference contours had crisp detail but were busier. experiments/woven-comparison.html and its screenshot record a second comparison. The selected open woven field combines flow engraving with coupled horizontal/vertical harmonic warps and fine luminous lines, avoiding the closed-loop object and blur.

The implementation is original. Research consulted The Book of Shaders, chapter 13, https://thebookofshaders.com/13/ (fBm, layered frequencies and domain warping), and attempted the linked Quilez domain-warping article, which was unavailable. No shader code or third-party artwork was copied. A harmonic field was chosen over a sampled noise shader for deterministic finite geometry, crisp SVG export and low idle cost.

## Construction

art.js hashes version + local YYYY-MM-DD into a fixed 32-bit seeded stream. Independent draws control phase, secondary phase, coordinate offset, vertical amplitude, spread, curvature coupling, tilt, center, stretch, frequency, palette shift and two fine-detail variables. Refreshing does not reseed randomly. Different device widths crop/scale the same canonical 1200×900 construction.

For curve index u in [0,1], x spans the plate with seeded stretch/offset. y combines a centered spread term modulated by a slow cosine, a broad sine, a second sine coupled to u, and a product of two smaller harmonics. This bends coordinate sampling rather than merely coloring a flat gradient. A seeded rotation sets the final composition. 128 paths × 193 points are rounded to 0.1 SVG units. Depth comes from density, line widths, opacity envelopes and a five-stop color field; no blur/filter, image asset or per-frame rendering is involved. Non-scaling strokes retain fine definition across display densities.

## Palette and time

A leap-aware fractional calendar year smoothly interpolates the shortest hue arc through four seasonal anchors. Daily hue shift gives identity; related offsets create a coherent five-color palette. Local time adds a smooth periodic night term, evening warmth, hue/luminosity changes and a colored ground. Light/dark appearances have separate lightness ranges. Night uses luminous sapphire/violet/magenta rather than just darkening the whole image. The calendar is a Northern-Hemisphere-inspired artistic cycle, not location/weather inference.

Geometry stays constant throughout a day. Palette mathematics is continuous; the visible plate is refreshed at ten-minute buckets while the existing housekeeping tick checks it. Re-rendering a screen calculates the current minute. There is no continuous animation loop. Reduced motion disables inherited transitions; hidden pages skip atmosphere updates. Personal entries do not influence artwork; completion stars remain a separate UI layer. This protects equal beauty and privacy, including shared cards.

## History and resource bounds

New recorded days use artVersion woven-v1; key is their local date and hour is the existing stored hour. Parameters are reproduced by the frozen versioned function rather than storing large SVGs. Clock-v1 and legacy functions remain unchanged. A current old day can display the new plate while its saved History retains its previous version; existing artwork is not silently relabeled. Keep v1 code for those records when introducing a future art version.

History thumbnails use 20 paths × 49 points; only the selected full plate uses 128 × 193. The geometry cache is bounded. A month of 30 thumbnails was tested as exactly 600 paths, with a full 128-path selected artwork. SVG is generated on render/time bucket, not on timer ticks or every frame. Sharing writes a standalone HTML card containing the art and selected bundled discovery only, with explicit creative/factual labels and factual source URLs. It contains no personal database or scripts. It does not promise native PNG/clipboard support.

## Actual checks

127 automated tests and 18 Chromium tests pass. Sixty-four representative renders cover four seasons × four times × both appearances × two widths. 2560px with DPR2 controls fit; 1440px/DPR2 crispness is also tested. Median cold SVG generation was 35ms, maximum 237ms in the loaded QA environment. Minimum measured art-caption contrast was 5.495:1. These measurements are environment-specific, not a device-wide battery/performance guarantee. Screenshots were inspected for color, detail, hierarchy, density and the absence of large blurred geometry. Native Safari/Firefox/assistive technology remains a separate limit.
