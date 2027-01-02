# Privacy & data flow

## Current personal app

No account or online identity exists. Entries never leave the browser through application code. There are no analytics scripts, ads, tracking pixels, remote AI calls, telemetry, cookies or third-party runtime dependencies.

    user entry → validation → localStorage on this origin
    local entries → atmosphere/history rendered in this browser
    explicit export → readable JSON downloaded to the user’s device
    selected backup → full validation → explicit replacement confirmation

The service worker stores application assets and editorial content in Cache Storage. It does not cache personal entries or upload a database. Hosting requests still reach the host and network providers, which may observe request metadata. Local-first does not make network access invisible to them.

Factual discoveries have optional external source links. Opening one visits that source; its ordinary privacy practices apply. Links use noreferrer and noopener and are not prefetched. Source pages are not required for offline reading of the already-bundled discovery.

## Local boundaries

Private by default: intentions, sleep, caffeine, hydration, reported energy, notes, focus history, puzzle and manual external game results and full personal history. These are readable to a person or script with access to the same browser/origin. Storage is not encrypted. A shared/unlocked device is not a private journal vault.

Hosted CSP restricts executable scripts and worker origin and disables objects, base overrides and form navigation. User text is escaped before HTML rendering. The self-contained edition requires inline scripts and intentionally omits that hosted CSP. Neither edition should load third-party scripts later without revisiting the threat model.

Exported JSON is also unencrypted and may contain sensitive notes. Users choose where to keep it and who can access it. Deleting local entries does not erase downloaded backups or OS backups. Browser data deletion/eviction may remove entries despite the app’s settings.

## Local migration and source originals

Before the first write after a valid Codex schema-1/2/3/4 upgrade, Glint retains exact original JSON in a separate local recovery key. Reviewed Claude imports also retain exact source JSON in the current schema-5 export. Settings exposes export/removal of that original. Individual day deletion does not change it, just as it does not change a downloaded backup. Confirmed whole-data deletion removes all four recovery keys and source archives along with current entries. Imported originals may retain records whose converted day has been deleted; remove/export originals explicitly in Settings.

The copy is unencrypted local data. It is not uploaded, and it may increase storage usage. A failed backup write stops migration persistence rather than silently deleting anything. See MIGRATION.md.

## Deletion and retention

Indefinite retention is the default. Seven- and thirty-day modes calculate candidate dates and offer explicit removal; nothing is deleted in the background. A running timer’s start day is excluded. History offers confirmed deletion of an individual day’s personal entries. Settings offers confirmed deletion of the complete local app database.

Local deletion has no trash. Export first if recovery matters. Confirmation text explains the scope. Puzzle results remain when deleting only a day’s personal entries, but are removed by whole-database deletion or confirmed retention removal.

Corrupted storage stays untouched. Export preserves the original bytes. A valid restore requires explicit replacement and first initiates a download of the previous database.

## Future connected boundary

The proposed service receives only anonymous ID, display name, accepted relationships, circle membership and explicitly selected snapshot fields. It never receives the personal database. Atmosphere is opt-in because even a color can indirectly disclose personal information.

A preview must show the exact shared payload before enabling sharing. Future background focus sharing would require its own opt-in; no app monitoring, location detection or third-party activity detection is planned.

Server-side permissions must be rechecked on every read/write. Revocation cannot erase information already seen, screenshotted or exported by another person. Do not keep durable friend snapshots offline; clear cached views on disconnect/revocation and label stale information until reconnection.

Connected identity deletion must revoke sessions, remove memberships, friendships and snapshots, invalidate codes and apply documented provider backup retention. None of that exists as a live service in this release.

Manual game results are local-only. No external game requests, scraping, APIs, accounts or sharing are implemented. The future-compatible record shape never grants permission to share. Local time art requires no location/network access.

## Quiet journal revision

Current mood/energy/direction/rhythm/color controls are retired, but previously entered values remain private local data and are included in validated exports. Schema-4 originals are retained at .pre-journal before the first schema-5 write. Whole-data deletion includes that fourth recovery key. Existing source imports and downloaded backups keep their independent deletion boundaries. Clock lighting uses no location permission or remote service. New puzzle assets and classic/mini results stay local; no data is shared by this revision.

## Woven revision

Generated artwork reads only its date, hour and interface appearance. Optional tracker quantities, intentions, private notes, focus labels and game results never enter the artwork or card. Saving a card explicitly downloads an offline HTML artifact with artwork and bundled discovery only; no sharing server/API is used. Schema-5 original bytes are retained at .pre-woven; deletion/export boundaries follow other originals. No analytics or third-party runtime dependency was introduced.


## Integrated atmosphere revision

The integrated atmosphere has no private-input dependency. The Daily HTML card contains only the date, public field and bundled discovery. No intentions, reflection, focus label, trackers or game results enter it. No new external requests, permissions or infrastructure are introduced.
