# Daily Sudoku formats

Shared reset remains 03:30 America/Chicago including DST, globally independent of a device's local date. Discovery policy is unchanged. Starting with shared puzzle date 2027-01-02, new daily puzzles use classic-9-v1. The transition instant is January 2, 2027 09:30 UTC (03:30 CST). Dates before it keep mini-4-v1. The format change is frozen in core.SUDOKU_TRANSITION and must never be moved after release.

sudoku9.js uses a date-seeded RNG from the frozen utility engine. Digit permutations and row/column permutations within shuffled bands/stacks create a valid solution. Clues are removed in seeded order only if the board remains completely solvable using naked singles. It retains 44 initial clues. Each accepted removal retains a forced, no-guess solution; the final board is explicitly checked against the solution. Tests independently count solutions across 1,000 consecutive classic dates, verify all clues and deterministic reproduction, and test invalid/multiple-solution boards. Existing ten-year daily selection/solver coverage remains.

These are conventional approachable puzzles, not thirty-second minis. Simplicity of required reasoning is verified; subjective completion duration varies and is not scored or penalized. Keyboard arrows and digits 1–9 are supported; mobile number buttons are arranged in two rows. Conflict marks supplement color. The timer counts time in the puzzle, not personal progress.

Schema-5 puzzles may contain 16- or 81-cell records. Old 16-cell records always validate against the frozen V1 generator, even if a backup contains a printed future date after the transition. When such a record is present, the UI retains its mini format for that date instead of overwriting it. 81-cell records validate against classic dates/clues and may be exported alongside minis. UTC legacyPuzzles remain a separate 4×4 archive. History labels formats and exposes read-only board snapshots. Schema-1 through schema-4 upgrades preserve all existing records and original source recovery.

No external puzzle collection, protected content, subscription or runtime service is used.
