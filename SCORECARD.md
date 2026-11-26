# SCORECARD — TOKEN LAUNCH RADAR

Score each row 0–10 from the contact sheet (the 3 screenshots) + dossier
source only, as the make.fun judge would. Fix the lowest row first. Stop when
every row ≥ 8, or two rounds fail to raise the minimum.

| # | Row | What 8+ looks like | R1 | R2 | R3 |
|---|-----|--------------------|----|----|----|
| 1 | Cover reads as a radar | Board shot instantly reads: ranked protocols, implied values with bars, dense real data, no empty space | 9 | | |
| 2 | Watchlist coverage | 40/40 watchlist covered, badge visible, board rows > 200 | 10 | | |
| 3 | Value model visible | Formula + multipliers shown on page; breakdown in detail adds up; no hardcoded names | 9 | | |
| 4 | Farm plans concrete | Steps name an action, a dollar cost and a time; category-aware, not slogans | 8 | | |
| 5 | Pre-token vs live separated | Live-token protocols clearly apart, shown with market values, never mixed into the ranking | 8 | | |
| 6 | Sortable + filterable | Search, category, chain, sort and toggles visibly work (filtered shot proves it) | 9 | | |
| 7 | Detail view | Detail shot shows facts + math breakdown + full farm plan for one protocol | 9 | | |
| 8 | Look (palette/type) | One dark palette, consistent spacing, numerals legible at contact-sheet size | 8 | | |
| 9 | Honesty | Snapshot date + DefiLlama source + "model claim, not a promise" visible; no live-data claim | 8 | | |
| 10 | Structure | One job per file, names say what they do; dossier text complete (source < 64 KB) | 9 | | |

## Round 1 notes (2026-11-26, from the 3 shots)

- Fixed before scoring: bar scale was linear (rows 2+ invisible) → square-root
  scale; table overflowed 1440px on long names → fixed layout + column widths.
- Weakest rows: 4 (steps 1, 3, 5–7 are the same scaffolding for every protocol;
  only step 2 varies by category), 5 (live separation is a tab, not visible in
  the board shot), 9 (the "model claim, not a promise" line sits in the footer
  and the drawer, below the fold in the board shot). All rows ≥ 8: stop here
  per BRIEF; the independent tester round is the next critique pass.

## Gate checklist (must all pass before handoff)

- [ ] `node main.ts` writes out/ (board.json, data.js, dashboard/, screenshots/, dossier.json); second run byte-identical
- [ ] board.json: ≥100 rows, ranks 1..N, implied non-increasing, all 40 watchlist slugs, farm_steps 3–12 × 20–600 chars
- [ ] dashboard source total ≤ 64 KB; no http(s) anywhere in dashboard files
- [ ] screenshots 3×, each ≤512 KiB (target ~300–350 KiB), 1440×900, whole JPEG
- [ ] dossier.json ≤1.5 MiB, byte-identical to buildDossier output
- [ ] `node scripts/check.mjs` passes (no console errors, board renders, controls work)
- [ ] `node cli/makefun.mjs check` (kit) passes on the repo commit + bundle
- [ ] LICENSE MIT, README from template, .makefun/owner.json, repo public on ocoot, created after 2026-11-14T10:00:00Z
