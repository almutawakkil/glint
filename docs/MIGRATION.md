# Schema-5 data preservation

Personal origin/key remains glint.personal.v1. The hosted URL/worker scope remains /glint/dist/. Standalone file-origin storage still varies across browsers and file names; use explicit JSON export/restore to transfer.

Schema 1/2/3/4 upgrade into 5 through validated conversion. All established fields remain: intentions/IDs/completion, notes, metrics including retired mood/energy, state/direction/manualHue, stored hour, named sessions/intention links, active timer, settings, games, original imports and both puzzle collections. Existing days without artVersion become legacy. New days carry clock-v1. Retiring controls does not remove values from exports or historical views.

Before the first schema-4 persistence, exact original JSON bytes are retained at glint.personal.v1.pre-journal. Original schema-3 bytes use .pre-release, schema-2 .pre-unified and schema-1 .pre-rc2 as before. Backup failure stops the write. Settings displays and can export/remove one original at a time without removing others. Delete-all includes all four keys after confirmation. Individual-day deletion and retention do not silently rewrite original source archives. Export first if recovery matters.

Mixed 16/81-cell shared puzzles roundtrip in puzzles; old UTC minis remain legacyPuzzles. Existing future-date minis stay mini. Unknown formats, changed clues, invalid complete boards and malformed dates are rejected before replacement. A complete restore remains reviewed replacement, not merge; it downloads the current database first. Unknown future schemas/corrupt data remain untouched and exportable. Older Glint rejects schema 5; rollback requires an original compatible export, never manual version edits.

Claude V1/V2 reviewed imports remain supported with exact source archives. Ambiguous units/scales/puzzle identities stay original-only. Their converted days use legacy artwork. Optional external game records remain local-date-v1 and independent of the Chicago puzzle window. See GAMES.md and SUDOKU.md.

Tests cover source-byte recovery, historical fields/artwork, mixed puzzle formats, malformed restores, named focus timing, 1,000-day history, deletion boundaries and quota protection. Actual Chromium migration and offline/worker-update behavior also pass. Browser eviction and file-origin portability are not guarantees.
