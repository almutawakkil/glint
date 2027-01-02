# Existing GitHub Pages deployment

Repository: https://github.com/almutawakkil/glint. Current public entry: https://almutawakkil.github.io/glint/ redirects to ./dist/. Existing main is ed512c7, whose Pages build/deployment succeeded. Root index.html and .nojekyll already resolve the former missing-root-index issue. No further deployment-configuration defect was observed; no new hosting infrastructure/workflow was introduced.

Keep the same /glint/dist/ URL and worker scope. Publish the complete rebuilt repository through the existing root-based configuration; do not move only index.html or omit sudoku9.js. Relative paths, manifest and scope remain ./ within dist. Existing localStorage remains on the same origin/key. Cache hash changes with assets and workers wait for explicit update or closed clients. The real-browser waiting-worker and offline tests passed. Publishing partial assets can still create inconsistent installs; deploy complete commits.

Commands: npm run build, npm test, npm run validate, npm start. npm run release packages the current checkout into ../glint-revision-release/ after tests, a fresh extracted rebuild/test and exact file comparison. It excludes Git metadata and transient development reports. Standalone Glint.html bundles all essential code, including Sudoku; it disables the worker even over HTTP. File-origin persistence and iPhone HTML previews are not equivalent to hosted installation.

The local revision branch is revision/quiet-journal-sudoku, based on ed512c7. The user authorized publication. Remote creation failed with HTTP403 Resource not accessible by integration. No authenticated CLI or signed-in browser fallback is available. Therefore no branch/merge/deployment was performed remotely and the new public version is unverified. Restore authorized GitHub repository write access, push this branch, run/review checks, then merge through the existing Pages source and verify the actual public URL and manifest/worker assets. Do not claim publication solely from a successful push.

Schema 5 preserves old data with exact schema-4 recovery and frozen old puzzle validation. The 9×9 transition is future-effective on shared date January 2, 2027 at 03:30 Chicago. If this release is delayed beyond that date, do not silently reassign recorded puzzles; review the documented policy before publishing. Existing future-date mini records remain protected. No backend/account/service purchase is required.

## 1.5 woven revision

The prior 1.4 release successfully published at merge41e3e22; the earlier blocked-write paragraphs above are historical. The woven revision continues experiment/mathematical-art and uses the same root→dist redirect and /glint/dist/ worker scope. Publish the complete regenerated tree, including art.js. Manifest/install identity and personal storage key stay unchanged. Schema6 preserves old art/data; .pre-woven retains exact schema5 bytes. The finite content epoch starts January5,2027 at03:30Chicago. Final deployed commit/public-byte checks are recorded in PR/Actions and the publication report; this file is a pre-merge snapshot.


## Integrated atmosphere revision

For the integrated revision, ambient.js is an essential relative asset in the static precache and inline standalone output. Keep the existing /glint/dist/ scope. Do not activate until every asset is cached. The worker retains explicit Save & update and writes no personal data; schema migration occurs through the application with a pre-ambient backup.
