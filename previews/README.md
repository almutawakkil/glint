# Actual browser previews

journal-{light|dark}-{8|12|19|23}-{390|1440}.png: the final clock-only journal, 16 real Chromium renders.
sudoku-{light|dark}-{390|1440}.png: the future 9×9 interface, four renders.
v1-reference-{light|dark}-{390|1440}.png: the recovered original V1 reference, four renders.

visual-audit.json records actual backgrounds/runtime errors and available reference. Browser-verification.json records the 15-case functional run, including real offline reopen and worker updates. The user-supplied reference archive had no screenshots, so those were newly rendered from its original source. No generated illustration is substituted for application screenshots.

Run npm run audit:visual with a suitable Chromium and development Playwright. GLINT_V1_REFERENCE points to the original V1 pwa directory. Screenshots contain only synthetic/empty local data. The previous missing-Chromium attempt is historical; a temporary external QA binary now enabled real checks. No runtime dependency was added to the app. Native Safari/iOS/Firefox testing remains separate.
