# BRIEF — TOKEN LAUNCH RADAR

## The contract (make.fun bounty "Build the best token launch radar", token-radar-01)

- **What it really is (read from RULES.txt, not from the bounty title alone):** a
  dashboard over a SEALED DefiLlama snapshot (`/input/snapshot.json`, fetched
  2026-11-14): 758 protocols ≥ $5M TVL, 40 on the house watchlist (≥ $50M TVL,
  no token, not wrapped/staked/bridged/versioned/CEX). The entry ranks
  pre-token protocols by an IMPLIED VALUE the entry's own model computes, and
  gives each one a concrete farm plan. This is NOT a pump.fun / PumpPortal
  live tape: the grader runs with NO network, the board must name snapshot
  protocols, and the dashboard may not reference any http(s) address. A
  pump.fun tape would fail the gate outright.
- **Deliverable:** `main.ts` at repo root (Node 22, stdlib only) reads the
  snapshot, writes `/output/board.json` (100–4,000 rows), `/output/data.js`,
  copies `dashboard/` + `screenshots/` to `/output`, writes
  `/output/dossier.json` via `buildDossier` from `vendor/makefun-board.ts`.
  Runs twice, byte-identical both times.
- **Judge:** AI judge (superbot, reasoning high) compares entries pairwise from
  (a) 3 screenshots (board, protocol detail, filtered view) and (b) the
  dossier source text. Criteria, most important first:
  1. Working radar: covers every watchlist protocol, ranks pre-token ones by a
     stated implied value, screenshots and code agree. Watchlist is the floor,
     never the ceiling.
  2. Value model: implied value follows from the snapshot's own figures — TVL,
     7-day growth, how long it has run with no token — not a hardcoded list of
     names. Separates protocols whose token already trades from those still
     to come.
  3. Farm plans: concrete steps with what they cost and how long they take,
     not slogans.
  4. Dashboard as a page: sortable and filterable, readable at a glance, a
     detail view for each protocol.
  5. Looks made: a chosen palette, consistent spacing, type that reads.
- **Gate (must pass or the entry scores 0):** dashboard/ has index.html + ≥1
  .css + ≥1 .js, ≤400 files / ≤4 MiB, no http(s) in attributes/CSS/JS imports;
  board.json rows 100–4,000, ranks exactly 1..N, implied values non-increasing,
  every watchlist slug covered, farm_steps 3–12 strings of 20–600 chars each;
  screenshots 3–4, each ≤512 KiB, long side ≤1440, short side ≥800, whole PNG
  or JPEG; dossier byte-identical to `buildDossier('/output',
  {text_max_bytes: 65536})`, ≤1.5 MiB. Keep each screenshot ~300–350 KB (three
  at the 512 KiB cap exceed the dossier) and dashboard source under 64 KB total
  so the judge reads it whole. MIT LICENSE, repo created after the bounty
  opened (2026-11-14T10:00:00Z), public, owned by ocoot, `.makefun/owner.json`
  naming wallet 5XrS76uzjrhf9pyMBVQpfL1SpyxX7Dk8vyFUncED2o39. Transcripts: ≥30%
  authored lines, ≥5 assistant turns with text, ≥2 revising writes of some
  file. README from the requirements template + repo About per repo_about.
- **Prizes:** $1,325 total — 1st $1,000, 2nd–5th $50 each, 6th–10th $25 each.
  Deadline entries: 14 Dec 2026 10:00 UTC = 17:00 WIB. Blind rounds: no public
  ranks until results (result due 28 Dec 2026). Quota: 5/day, 10 total
  (verified can_submit=true before build).

## The model (radar-2 — deliberately different from the kit starter's radar-1)

Implied value from the snapshot's own figures only, same function for every
protocol, no name ever special-cased:

```
base      = tvl_usd × 0.30
growth    = clamp(change_7d, -50, +150) %          (null → 0)
growth×   = 1 + growth/100 × 0.60
maturity× = 0.55 + min(age_days, 1460)/1460 × 0.45 (age unknown → 365 d)
breadth×  = 1 + 0.02 × min(max(chains − 1, 0), 5)  (1.00–1.10)
implied   = max(1, round(base × growth× × maturity× × breadth×))
```

- **Board:** all 40 watchlist slugs + EVERY rankable pre-token protocol below
  the floor (pre-token, not CEX, not a versioned pool) — ~230 rows, the radar
  that finds the early ones, not just the floor. Live-token protocols are kept
  apart: top 24 by market cap shown as "Already launched — reference", with
  the market's own value, never a model value.
- **Farm plan:** 7 steps per protocol, generated from its own record
  (category, chains, TVL, age): fresh wallet, the category's one action with a
  capital tier from TVL ($50/$100/$150/$250), weekly qualifying action, hold
  window from age (30/45/60 days), verify on the protocol's own points page,
  exit/unwind step, farm log. Each step carries Cost + Time.

## The dashboard (dark radar-terminal)

- One palette everywhere: near-black `#0b0f0e` panels, phosphor green `#3ddc84`
  accents, amber `#ffb020` for implied value, red/green for 7d change.
  Monospace numerals, dense table, no framework, no network, no external font.
- Header: title, snapshot as-of + DefiLlama source, counts (758 protocols /
  40 watchlist / N board rows), honest line: "Snapshot data. Implied values
  are this entry's model claim, not a promise of a token."
- Model sandbox: sliders for base multiple (0.10–0.50), growth weight (0–1),
  maturity horizon — the page re-ranks the board live from the same rows.
  The formula is printed next to the sliders so the judge can see the model.
- Stats strip: board rows, watchlist covered 40/40, top-10 combined implied
  value, median 7d change.
- Controls: text search, category select, chain select, sort (Implied / TVL /
  Growth / Age / Name), toggles Watchlist only / Early only, Live-token
  reference view.
- Table: rank, protocol (name + slug + category chip + watchlist badge),
  chains (first 2 + n more), TVL, 7d, age, implied value with bar, Farm button.
- Detail drawer (per protocol): full facts, value breakdown showing the math
  (base × growth× × maturity× × breadth× = implied), the 7-step farm plan with
  cost/time, and the no-token disclaimer.
- Deterministic `?shot=` states for screenshots (see `scripts/shoot.mjs`).

## Structure (criterion: judge reads file/function names)

One job per file, named for what it does:
- `main.ts` — read snapshot, build board + data.js, copy dashboard/ +
  screenshots/, write dossier.json
- `lib/model.ts` — snapshot parse, implied-value model, board build, farm
  plans, live rows, data script
- `lib/format.ts` — money / percent / age formatting shared by model + page
  (kept tiny; page formatting lives in app.js)
- `vendor/makefun-board.ts` — kit library, `buildDossier` (copied unchanged)
- `dashboard/index.html` — shell, header, controls, table, drawer, footer
- `dashboard/app.css` — the whole palette + layout
- `dashboard/app.js` — render, filter/sort, detail drawer, model sandbox
- `scripts/serve.mjs` — local static server for check/shoot
- `scripts/check.mjs` — headless load: no console errors, board renders,
  filters + detail + sandbox actually work
- `scripts/shoot.mjs` — the same 3 shots every round, 1440×900 JPEG
- `screenshots/` — 1-board.jpg (cover), 2-detail.jpg, 3-filtered.jpg

## Screenshot plan (the cover decides the first impression)

1440×900 JPEG, each ~300–350 KiB (≤512 KiB cap).
1. `1-board.jpg` — the full board: header + stats + filters + top rows with
   implied-value bars. The whole radar in one frame.
2. `2-detail.jpg` — detail drawer open on rank 1, value breakdown + farm plan
   visible.
3. `3-filtered.jpg` — filtered view (category filter + sort by growth), showing
   the radar finds the early movers.

## Verification loop

Build → `node main.ts` (writes out/) → `node scripts/check.mjs` (load, no
console errors, board renders, controls work) → `node scripts/shoot.mjs`
(same 3 shots every round) → `node cli/makefun.mjs check` from the kit →
fresh critic scores SCORECARD.md rows 1–10 from the contact sheet only → fix
the lowest row → repeat. Stop when every row ≥ 8, or two rounds in a row fail
to raise the minimum. DO NOT submit — coordinator runs tester, check, bundle
and submit after this build.
