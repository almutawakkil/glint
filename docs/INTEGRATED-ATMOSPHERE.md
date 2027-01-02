# Ambient field v1

The prior woven renderer (src/art.js) and its studies are frozen. src/ambient.js is a separate versioned painter for newly recorded days. There is no active art panel. Its image sits inside #ambient behind the centered interface and is noninteractive and hidden from accessibility APIs.

## Mathematics

The version/date string seeds 32-bit integer mixing. Independent draws determine color family, hue offset, phase, turn, spatial frequency, warp, tilt, depth and offset. The current implementation uses phase/turn/scale/warp/offset in the field, and family/hue in the palette. Reserved independent parameters remain frozen for compatibility rather than changing historical composition later.

Noise interpolates four integer-hashed corners with q(t)=6t⁵−15t⁴+10t³. Three octaves have weights .62/.27/.11 and noninteger frequency multipliers to avoid obvious repetition. Two independent noise fields warp coordinates. A coupled pair of sine fields and a further noise field select continuous positions in a four-stop, related-color palette; another low-amplitude field supplies optical depth. There is no array of circles, Gaussian-blurred geometry, repeating engraving or infinite animation. Pixel values are bounded RGBA; the size limit is one million samples. The UI computes 420×300 samples for the backdrop and 72×56 for thumbnails, caches at most forty images and does no field computation between ten-minute buckets. No personal values enter the painter.

Season uses a leap-aware fractional year with quintic transitions between sapphire, jade, warm summer and plum tendencies. Seasonal color contributes a restrained .23 hue blend to a primarily daily family. Local time supplies a continuous 24-hour cosine for nighttime, with smooth Gaussian dawn/evening warmth. Night preserves color, while palette luminance limits protect text. Light appearance has a lower palette luminance bound. Muted foreground colors were adjusted after actual field-contrast checks. These are aesthetic/readability bounds, never wellness rules.

The local calendar date is independent of the Chicago 03:30 puzzle/discovery date. A refresh reproduces the same field for the same version/date/time bucket/theme. SVG woven rules, old clock rules and legacy artwork remain separately dispatched in History. Browser PNG encoding bytes may differ across engines; deterministic numerical field samples and stored version/date/hour define identity, not PNG byte identity across browsers.

## Warmth and restraint

Two welcoming phrases per time band vary by date. No wording ranks accomplishment or implies mood. Twelve small, white winter particles use slow compositor transforms. They pause when hidden and stop entirely for reduced motion. The new field itself never animates continuously. Green completion stars and the existing short completion response are kept. Recording nothing produces the same complete artwork.

## Reference comparison

previews/integrated/reference-41e3e22-*.png records the actual old desktop/mobile render. Both use the same width and date as the new winter renders. A first integrated color trial was too saturated; the final field tones down those regions and bounds luminance. The prior crisp-line exhibition was deliberately not reused on Today. Its mathematical seed discipline and historical renderer are preserved.
