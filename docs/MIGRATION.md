# Migration and recovery

Keep a JSON export before changing editions/origins. The same hosted origin/key permits automatic Codex upgrades; standalone file renaming may create separate storage. No data conversion writes into the original prototype files.

## Codex schemas 1/2/3 to schema 4

Compatible intentions, IDs, completion, metrics/units, notes, sessions, settings and active focus are validated and preserved. Schema 2 gains empty sourceArchives and manualHue. Schema 1 gains independent direction/check-in defaults, with original UTC puzzle boards/time/completion in legacyPuzzles. They are not renamed into Chicago-policy puzzles; equal printed date strings may legitimately represent different windows.

Migration initially runs in memory. Before the first persisted mutation, exact original schema-2 bytes are saved once at glint.personal.v1.pre-unified; schema-1 originals use .pre-rc2. Backup failure stops the write. Settings exports/removes the displayed original independently; removing one does not remove another. Whole-data deletion includes all three original keys. Individual-day deletion never silently rewrites original archives.

Malformed/unknown data is rejected/protected. Current schema-4 export roundtrips through the validator. A restore is replacement, not merge: review its summary, export the current database and confirm replacement. Original-byte recovery is the rollback path; never manually strip a version field to backport data.

## Claude V1 and V2 imports

The importer detects the prototype shapes and previews differences before confirmation. Compatible intentions and notes, explicit sleep hours and caffeine mg, focus sessions, theme/retention/visibility and explicit colors transfer. A single valid active session can transfer with timestamps/paused state. Multiple active sessions are not guessed; the original retains them.

Water cups, five-point energy/mood/nutrition representations and different Claude puzzle seeds/date windows remain in the exact original JSON under sourceArchives. They are not silently converted into canonical measurements or puzzle results. The UI warns which fields remain original and exposes the source in History and Settings for reading/export. The original is retained even when some fields transferred. The generic schema migrator refuses Claude data, forcing this reviewed path.

Archives are private, unencrypted and local. Up to ten archives with a combined maximum five MiB of original string data are validated. Current import is replacement-only, so it does not accumulate arbitrary prototype databases. Source originals can be exported or explicitly removed. Removing a day's converted entries leaves its source original intact; whole-data deletion removes both. Downloaded copies cannot be erased by the app.

Tests include exact-byte backup, schema-1/2/3/4 roundtrips, incompatible-source refusal, ambiguous units, active-timer ambiguity, malicious/malformed input, UI restore handlers, archive readability, multiple backup deletion boundaries and 1,000 days of retained history. Physical-browser recovery/storage behavior is still unverified.

## Final schema-4 addition

Schema 3 is validated into schema 4 with all existing fields preserved; empty gameResults and settings.games are added. Before its first write, exact schema-3 bytes are retained once at glint.personal.v1.pre-release. This is the first displayed recovery copy, followed by the older .pre-unified and .pre-rc2 copies. Settings can export/remove each displayed original independently. Delete-all includes all three keys. Quota-failure tests verify no replacement of the original database. Older Glint rejects schema 4 rather than silently stripping the new recreational records. Use an original backup for rollback.

Manual game records use a dedicated gameResults[localDate][game] collection so Chicago resets cannot replace them. They survive disabling a game, versioned exports and restores. Explicit retention review includes game-only dates. Deleting personal entries for a day leaves game results; edit/remove a result through History or use reviewed retention/delete-all. See GAMES.md.
