# SCORECARD — TOKEN LAUNCH RADAR

Score each row 0–10 from the contact sheet (the 3 screenshots) + dossier
source only, as the make.fun judge would. Fix the lowest row first. Stop when
every row ≥ 8, or two rounds fail to raise the minimum.

| # | Row | What 8+ looks like | R1 | R2 | R3 |
|---|-----|--------------------|----|----|----|
| 1 | Cover reads as a radar | Board shot instantly reads: ranked protocols, implied values with bars, dense real data, no empty space | 9 | 9 | |
| 2 | Watchlist coverage | 40/40 watchlist covered, badge visible, board rows > 200 | 10 | 10 | |
| 3 | Value model visible | Formula + multipliers shown on page; breakdown in detail adds up; no hardcoded names | 9 | 10 | |
| 4 | Farm plans concrete | Steps name an action, a dollar cost and a time; category-aware, not slogans | 8 | 9 | |
| 5 | Pre-token vs live separated | Live-token protocols clearly apart, shown with market values, never mixed into the ranking | 8 | 8 | |
| 6 | Sortable + filterable | Search, category, chain, sort and toggles visibly work (filtered shot proves it) | 9 | 10 | |
| 7 | Detail view | Detail shot shows facts + math breakdown + full farm plan for one protocol | 9 | 10 | |
| 8 | Look (palette/type) | One dark palette, consistent spacing, numerals legible at contact-sheet size | 8 | 9 | |
| 9 | Honesty | Snapshot date + DefiLlama source + "model claim, not a promise" visible; no live-data claim | 8 | 8 | |
| 10 | Structure | One job per file, names say what they do; dossier text complete (source < 64 KB) | 9 | 9 | |

## Round 1 notes (2026-11-26, from the 3 shots)

- Fixed before scoring: bar scale was linear (rows 2+ invisible) → square-root
  scale; table overflowed 1440px on long names → fixed layout + column widths.
- Weakest rows: 4 (steps 1, 3, 5–7 are the same scaffolding for every protocol;
  only step 2 varies by category), 5 (live separation is a tab, not visible in
  the board shot), 9 (the "model claim, not a promise" line sits in the footer
  and the drawer, below the fold in the board shot). All rows ≥ 8: stop here
  per BRIEF; the independent tester round is the next critique pass.

## Round 2 notes (2026-11-28, from the 4 shots + check.mjs)

Targets were the three v1 KECIL defects + judge-brief §6 directions:

- **Farm plan in one frame (brief #3):** drawer compacted (kv 3 cols × 2 rows,
  math line-height 1.9→1.55, step padding/font tightened) + a plan summary line
  computed from the same step costs/times. Measured by check.mjs:
  **5 of 7 steps fully visible** in the 900 px frame (was 2), each with its own
  Cost + Time line; step 6 starts at the bottom edge, step 7 below the fold.
- **Watchlist 40/40 in one frame (brief #1):** new 4th screenshot
  `4-watchlist.jpg` (`?shot=watchlist`): chrome stripped, dense 17 px rows,
  caption states "WATCHLIST ONLY — 40/40 covered · ranked by implied value ·
  ranks shown are board ranks #1–#226". Measured: **40/40 rows, last row bottom
  787 px** (112 px spare). Board ranks are non-sequential where early rows
  interleave (…, 31, 33, 35, 36, 38, 40, 41, 46, 48) — honest, by design.
- **KECIL-1 (math did not add up):** multipliers now 4 decimals
  (× 0.9868 × 0.7174 × 1.1000); 826.2M × 0.9868 × 0.7174 × 1.1000 ≈ $643.3M
  vs shown $643.4M — exact within rounding.
- **KECIL-3 (filtered view renumbered 1..N):** rank column now shows the
  position in the FULL board under current tuning everywhere. Filtered shot:
  Fira **#108** (was #1), Curvance #23, Vena #186 — verified in the frame and
  by a check.mjs assertion (rank after growth-sort is 32, not 1).
- Dossier grew 542,015 → 843,131 bytes (4th screenshot embedded) — still
  ≤1.5 MiB; dossier **text 38,856 bytes**, under the 65,536-byte full-read
  limit this judge reads. Dashboard source 38,587 bytes (≤64 KB).
- Kit check: 14 passed, 0 failed, 6 skipped, 5 checked at submission
  (expected: wallet/owner.json, repo-created-after-open, commit-in-repo —
  v2 not pushed yet — and duplicate_snapshot, all site-side at submit).

Remaining defects (honest): steps 6–7 of the farm plan are still below the
fold in the detail shot; farm-plan step text is still category scaffolding
(only step 2 varies by protocol category) — content depth, not layout, is the
remaining lever for brief #3; the watchlist shot has ~110 px of empty space
at the bottom; chains show first-chain-only in the dense watchlist shot
(second chain hidden there only). All rows ≥ 8: stop here per BRIEF.

- [x] `node main.ts` writes out/ (board.json, data.js, dashboard/, screenshots/, dossier.json); second run byte-identical
- [x] board.json: ≥100 rows, ranks 1..N, implied non-increasing, all 40 watchlist slugs, farm_steps 3–12 × 20–600 chars
- [x] dashboard source total ≤ 64 KB; no http(s) anywhere in dashboard files
- [x] screenshots 4×, each ≤512 KiB (target ~300–350 KiB), 1440×900, whole JPEG
- [x] dossier.json ≤1.5 MiB, byte-identical to buildDossier output
- [x] `node scripts/check.mjs` passes (no console errors, board renders, controls work)
- [x] `node cli/makefun.mjs check` (kit) passes on the repo commit + bundle
- [ ] LICENSE MIT, README from template, .makefun/owner.json, repo public on ocoot, created after 2026-11-14T10:00:00Z
