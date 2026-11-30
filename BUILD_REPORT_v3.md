# BUILD REPORT — Token Launch Radar v3 (token-radar-01)

- **Tanggal:** 30 Nov 2026
- **Builder:** revisi v3 (atas perintah user 30 Nov 19:30 WIB "Jalankan semuanya";
  persetujuan blanket 30 Nov 07:32 WIB + otomasi penuh 26 Nov 22:22 WIB)
- **Brief otoritas:** `~/workspace/makefun/judge-briefs.md` §6 — kriteria berurut.
  Juri Token Radar membaca **teks dossier PENUH (≤65.536 byte)**.
- **Basis:** v2 ter-submit 28 Nov 2026 (01a222bd, klaim AF-X10NX,
  remote 6c80f9eba2b9caf1ec48b7518e29a0482474ad18). Analisis lengkap:
  `ANALYSIS_REPORT.md` (v2 BUILD_REPORT.md dipertahankan terpisah).

## Perubahan (semua mengarah ke kriteria brief #3)

### 1. Isi farm plan spesifik per protokol — `lib/model.ts` + `dashboard/app.js`
`farmPlan()` ditulis ulang; `weeklyAction()` baru dengan 12 cabang kategori
(lending/CDP/kolateral, dex/yield/farm, bridge, staking/restaking,
perpetual/derivatif/opsi, prediksi, kurator/alokator/vault, stable/algo-stables,
RWA, asuransi, launchpad, default). Ketujuh langkah kini menyebut data protokol
sendiri: nama, chain utama, tier modal, umur hari, tanggal snapshot.
- Langkah 1: "Open a fresh wallet on Base with only the $150 for Steakhouse
  Financial; keep the seed phrase offline."
- Langkah 3: aksi mingguan per kategori (contoh kurator: "Once a week, check the
  Steakhouse Financial vault's allocation on Base; top up if the strategy
  changed.")
- Langkah 4: hold + umur ("…has run 543 days with no token, so activity spans
  snapshots."). Langkah 5: cek points + umur. Langkah 6: exit + modal + chain.
  Langkah 7: log + nama + tanggal snapshot.
- **Cost/time hanya dipadatkan penulisannya** ("under $3 gas", "~$2 gas/week",
  "$150 locked", "free to check", "~$4 gas to unwind") — angka untuk rumus
  summary tidak berubah. Tidak ada fakta yang dikarang: semua variasi dari
  data snapshot; langkah 5 tetap kondisional ("check whether … qualifies").
- Kedua implementasi HARUS identik — terverifikasi AGREE 7/7 (lihat bawah).

### 2. 7/7 langkah dalam satu frame — `dashboard/app.css` + teks aksi
- `.steps li` padding 7→5 px, margin 6→4 px; `.steps .cost` margin 2→1 px;
  `#detail h3` margin 14→8 px; drawer padding atas 20→12 px; `.kv`/`.math`
  line-height 1.3/1.35; `white-space: nowrap` pada `.kv .k`/`.v`; label kv
  "Implied value" → "Implied"; kv Chains "11 · Base, Ethereum" → "Base +10".
- Teks aksi dipangkas ke ≤2 baris per langkah (kata pengisi dipotong; data
  protokol tetap).

### 3. Footer data shot watchlist — `dashboard/app.js`
Caption: "…combined implied $2.89B · median age 535 days" (dihitung dari
40 protokol watchlist; diverifikasi sama dengan hitungan independen snapshot).

### Yang TIDAK berubah
Value model (`scoreProtocol`, TUNING), ranking, 226 baris, pemisahan
live/pre-token, `vendor/makefun-board.ts`, `main.ts`, struktur dossier.

## Verifikasi builder
- `main.ts --input ~/workspace/makefun/token-radar-01-kit/input/snapshot.json`:
  758 protokol, 40 watchlist, 226 baris (186 early, 24 live), 0 boardIssue;
  deterministik (2 run byte-identik, `diff -r` bersih).
- Distinctness langkah (226 baris, `out/board.json`): S1 1→**226**, S2 226,
  S3 1→**226**, S4 7→**217**, S5 1→**216**, S6 1→**71**, S7 1→**226**;
  226/226 rencana berbeda; semua langkah 20–600 karakter; rank 1–226;
  implied monoton turun; rank 1 Steakhouse $643.369.166, rank 40 Tulipa
  Capital, rank 226 Monarq.
- `node scripts/check.mjs`: **CHECK PASSED** — `visibleSteps: 7` (v2: 5);
  watchlist last row bottom 787,53 px ≤ 900; 0 error di semua mode
  (board/detail/filtered/sort/sandbox/live/shots).
- Drawer vs board.json (probe DOM Playwright): **AGREE 7/7** — aksi + cost +
  time identik untuk Steakhouse Financial.
- Plan summary: "7 steps · $150 capital · ≈$25 gas · 30-day hold ·
  ~95 min hands-on" — gas 25 & hands-on 95 cocok hitungan ulang (weeks=5).
  Math block: TVL $2.75B × 0.30 = $826.2M, growth -2.2% → ×0.9868, maturity
  (1.5y) → ×0.7174, breadth (11 chains) → ×1.1000 = $643.4M (sama seperti v2).
- Dossier text 43.011 byte < 65.536; dashboard 42.845 byte ≤ 64 KB.
- Re-shoot `node scripts/shoot.mjs` (4 shot 1440×900 JPEG): 136/132/129/203
  KiB, semua ≤512 KiB; **byte-identik pada pengulangan**; hanya
  2-detail.jpg + 4-watchlist.jpg berubah (board/filtered identik v2).
- Shot 2-detail.jpg diperiksa visual: 7 langkah + cost/time + plansum + math
  block terlihat penuh dalam satu frame; tidak ada teks terpotong.
- Git (belum commit): `M dashboard/app.css, dashboard/app.js, lib/model.ts,
  screenshots/2-detail.jpg, screenshots/4-watchlist.jpg`;
  `?? ANALYSIS_REPORT.md, BUILD_REPORT_v3.md` (baru, bagian dari v3).

## Referensi konsep (bukan kode — tidak ada yang di-clone/copy)
- Syndicate, "Crypto Airdrop Farming in 2026: The Complete Guide"
  (portal.sndct.app/crypto-airdrop-farming/) — alur 7 langkah.
- HittinCorners, "Airdrop & Points Research Desk" (hittincorners.com/farming/)
  — loop discover → rules → size small → log evidence → review/stop.
- DeFiAirdrops.com, "DeFi Airdrop Guide" (defiairdrops.com/airdrop-guide/) —
  anggaran cost/time per aksi + campaign log.

## Self-scores per brief criterion (1–5), v2 → v3

| # | Criterion | v2 | v3 | Why |
|---|-----------|----|----|-----|
| 1 | Working radar — 40/40 watchlist, ranking pre-token | 5 | **5** | Tidak berubah; caption watchlist kini membawa combined implied + median age |
| 2 | Value model — angka snapshot, math cocok | 5 | **5** | Math + ranking tidak berubah |
| 3 | Farm plans — langkah konkret + biaya + durasi | 4 | **5** | 7/7 langkah terlihat dalam satu frame DAN isi kini spesifik per protokol (226/226 rencana berbeda; S1 1→226, S3 1→226, S7 1→226 teks berbeda; 0 baris fallback generik) |
| 4 | Dashboard — sort/filter/detail, rank konsisten | 5 | **5** | Tidak berubah |
| 5 | It looks made — palet/spacing/type | 4 | **4** | Drawer lebih rapat tapi tetap 13/12 px, palet sama |

## Sisa kelemahan (jujur)
1. Langkah 6 (exit plan) hanya 71 teks berbeda — variasi dibatasi kombinasi
   modal×chain; isinya menyebut modal + chain (nama protokol TIDAK disebut di
   langkah 6 — nama ada di header drawer).
2. Juri membaca tepat 3 screenshot (board, detail, filtered) per RULES.txt —
   shot watchlist ke-4 mungkin tidak dilihat; tidak ada kerugian karena
   ketiga shot lain tetap membawa perbaikan v3.
3. Sim-judge membaca outline saja, bukan teks dossier penuh — panel v3-vs-v2
   bisa seri di k3 meski teks dossier v3 jauh lebih dalam.

## Handoff
- Local saja — **belum commit, belum push, belum submit** (langkah koordinator).
- Berikutnya: tester independen → TEST_REPORT.md → sim-judge panel v3 vs v2
  → push via PAT → bundle → submit. Tutup 14 Des 2026 17:00 WIB.
