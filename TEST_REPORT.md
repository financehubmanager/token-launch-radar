# TEST REPORT — TOKEN LAUNCH RADAR v2 (token-radar-01)

- **Tanggal pengujian:** 28 Nov 2026, ~22:00–22:15 WIB
- **Penguji:** tester independen (uji ulang dari nol; bukan builder)
- **Commit yang diuji:** `424a10f` (HEAD, working tree bersih)
- **Bounty:** token-radar-01 — "Build the best token launch radar" ($1.325; 1st $1.000, 2nd–5th $50, 6th–10th $25)
- **Entries close:** 2026-12-14T10:00:00Z
- **Snapshot:** `~/workspace/makefun/token-radar-01-kit/input/snapshot.json` (758 protokol, as_of 2026-11-14, watchlist 40)
- **Otorisasi:** Otomasi penuh make.fun disetujui user 26 Nov 2026 22:22 WIB; user 28 Nov 2026 21:44 WIB memerintahkan 'Jalankan Turkey, Token Radar dan Negara'.
- **Verdict akhir: LAYAK SUBMIT** — siap lanjut ke sim-judge → push → bundle → submit. Tidak ada cacat KRITIS atau SEDANG; 4 cacat KECIL di bawah (semua warisan/kosmetik) tidak menghalangi gate maupun penilaian juri secara material. Ketiga KECIL v1 (math 2 desimal, 2/7 langkah terlihat, penomoran ulang 1..N) **teratasi dan terverifikasi**.

## Ringkasan eksekusi

| # | Perintah / tindakan | Hasil |
|---|---------------------|-------|
| 1 | Baca `BUILD_REPORT.md`, `BRIEF.md`, `SCORECARD.md`, `judge-briefs.md §6`, `RULES.txt` kit | Dibaca; kontrak dipahami — juri membaca teks dossier PENUH (≤65.536 byte) + screenshot |
| 2 | `git log` / `git status` / `git rev-parse HEAD` | HEAD = `424a10f`, working tree bersih |
| 3 | `node scripts/check.mjs --port 8114` | **CHECK PASSED** (lihat Gate 1) |
| 4 | `node scripts/shoot.mjs --port 8115 --out /tmp/shoot-tester-tr` + `cmp` keempat shot | **4/4 IDENTICAL** byte-per-byte dengan commit |
| 5 | `MAKEFUN_OUTPUT_DIR=/tmp/tr-t1` dan `/tmp/tr-t2` + `diff -r` + `diff -r out` | Identik; dossier sha256 `9d8d85e3…` = klaim builder; board.json sha256 `475f8e18…` = klaim builder |
| 6 | Validasi `out/board.json` vs snapshot (script Node) | Semua gate board PASS (lihat Gate 3) |
| 7 | Probe DOM `?shot=watchlist` (Playwright, 40 baris sebagai teks) | 40/40 baris cocok persis dengan `board.json` (lihat Gate 7) |
| 8 | Hitung ulang math drawer + baris ringkasan rencana | Keduanya cocok persis (lihat Gate 8) |
| 9 | `diff vendor/makefun-board.ts` vs kit starter; `git diff aeec744 424a10f -- lib/ main.ts vendor/` | Vendor identik; model/main/vendor **0 baris berubah** vs v1 |
| 10 | `grep -E 'https?://'` pada `dashboard/`, `main.ts`, `lib/` | 0 temuan |
| 11 | `node cli/makefun.mjs check --repo … --transcripts transcripts-token.tar.gz` (kit) | **14 passed, 0 failed, 6 skipped, 5 checked at submission** = klaim builder |
| 12 | Cek screenshot (dimensi, integritas JPEG, ukuran, isi visual) + lihat langsung keempatnya | 4 JPEG 1440×900, utuh, ≤512 KiB, identik dengan `out/screenshots/` |
| 13 | Baca `dashboard/app.js` (farmPlan, summary, renderBoard, watchlist shot) | Semua klaim layout terkonfirmasi dari kode; scaffolding langkah terkonfirmasi (lihat KECIL-1) |
| 14 | Baca RULES.txt baris 34, 39, 47 soal jumlah screenshot | Dinilai (lihat Gate 9): shot ke-4 aman |

## Hasil tiap gate

### Gate 1 — `scripts/check.mjs` — PASS (dijalankan sendiri, port 8114)

```
BOOT     {"rows":226,"shown":60,"selected":null,"view":"board","topImplied":643369166,"errors":[]}
DETAIL   {"open":true,"steps":7,"visibleSteps":5,"head":"Steakhouse Financial …"}
FILTERED {"rows":14,"shown":14,"topImplied":27044176,"errors":[]}
SORT     before "Steakhouse Financial" → after "Shift DeFi", rankAfter "32"
SANDBOX  before 643369166 → after 1072281944
LIVE     {"rows":24,"hidden":false}
SHOT board    {"rows":226,"shown":60}
SHOT detail   {"rows":226,"selected":"steakhouse-financial"}
SHOT filtered {"rows":14}
SHOT watchlist {"rows":40,"shown":40}
WATCHLIST last row bottom {"lastBottom":787.53125}
CHECK PASSED
```

Tidak ada console error, page error, request gagal, atau request eksternal. Klaim builder terkonfirmasi angka demi angka: **visibleSteps 5** (dulu 2), rank setelah sort-by-growth **32** (bukan 1), watchlist **40/40, baris terakhir 787,53 px** (≤900).

### Gate 2 — Determinisme build — PASS

Dua build segar ke `/tmp/tr-t1` dan `/tmp/tr-t2` byte-identical (`diff -r` bersih); `out/` identik dengan build segar. Dossier sha256 `9d8d85e347a9c9cb121b4d32a6a34f1800cf315e3c797ac97ca7dfc049d9e9d2`, board.json sha256 `475f8e1804bf6ff55da27a7a2ecc07fa722ecfa1a2cacd4fa7ef907a5b68581a` — keduanya sama persis dengan klaim builder.

### Gate 3 — `board.json` vs snapshot — PASS

- 226 baris, rank persis 1..226 masing-masing sekali ✓
- `implied_value_usd` monoton turun seiring rank; semua positif ✓
- Semua 40 slug watchlist snapshot ada di board, 0 hilang (verifikasi via irisan slug, bukan field boolean — board tidak punya kolom watchlist) ✓
- Fira **#108**, Curvance **#23**, Vena Finance **#186** — cocok dengan klaim builder dan dengan shot filtered ✓
- Rank 1 Steakhouse Financial, rank 40 Tulipa Capital ✓
- Tiap baris 7 farm steps ✓

### Gate 4 — `dossier.json` — PASS

- 843.131 byte (≤1,5 MiB ✓), teks **38.856 byte** < 65.536 — lengkap, tidak terpotong; semua source dashboard masuk utuh ✓
- 4 gambar (1-board, 2-detail, 3-filtered, 4-watchlist), cover = gambar 0 (1-board.jpg) ✓
- Tiap screenshot ≤512 KiB (139.602 / 124.739 / 132.151 / 205.381 byte) ✓

### Gate 5 — File dashboard & larangan http(s) — PASS

- `dashboard/` total **38.587 byte** (≤64 KB ✓)
- 0 referensi `http(s)` di `dashboard/`, `main.ts`, `lib/` ✓ (satu-satunya string URL di output adalah field `source` snapshot di `out/data.js`, teks terlihat yang diizinkan RULES.txt — sama seperti v1)
- `vendor/makefun-board.ts` identik dengan kit starter ✓
- `lib/model.ts`, `main.ts`, `vendor/` = **0 baris berubah** vs commit v1 `aeec744` (model radar-2 + data tidak disentuh) ✓

### Gate 6 — Kit check — PASS (14/0/6/5)

`node cli/makefun.mjs check` dari kit dengan bundle v1 `transcripts-token.tar.gz`: **14 passed, 0 failed, 6 skipped, 5 checked at submission** — sama persis dengan klaim builder. Kelima item submission-time adalah yang diharapkan (repo_public, repo_owner, repo_created_after_open, commit_in_repo — v2 belum di-push — dan duplicate_snapshot; semuanya diputuskan situs saat submit). Catatan: output check memuat saran unduh kit baru via curl — **tidak diikuti** (praktik berdiri: kit lokal dipakai apa adanya; submit tetap berhasil di versi ini).

### Gate 7 — Screenshot, dilihat langsung + probe DOM — PASS

| File | Ukuran | Dimensi | Re-shoot |
|------|--------|---------|----------|
| `screenshots/1-board.jpg` | 139.602 byte | 1440×900 | IDENTICAL |
| `screenshots/2-detail.jpg` | 124.739 byte | 1440×900 | IDENTICAL |
| `screenshots/3-filtered.jpg` | 132.151 byte | 1440×900 | IDENTICAL |
| `screenshots/4-watchlist.jpg` | 205.381 byte | 1440×900 | IDENTICAL |

- **1-board.jpg:** header "RANK" (dulu "#"), rank 1–12, badge WATCHLIST, model bar + stats tidak berubah. Bersih.
- **2-detail.jpg:** kv grid 3×2, math × 0.9868 × 0.7174 × 1.1000, baris ringkasan rencana, **langkah 1–5 penuh dengan Cost + Time**; langkah 6 baru mulai di tepi bawah frame. Klaim "5 dari 7 terlihat" terkonfirmasi visual.
- **3-filtered.jpg:** Lending, sort 7d growth — Fira **#108**, Curvance #23, Vena #186, Flux #37, Granite #207. Board rank bertahan di filter/sort — KECIL-3 v1 teratasi, terkonfirmasi visual.
- **4-watchlist.jpg:** 40/40 baris dalam satu frame, board rank 1–48 tidak berurutan (…, 31, 33, 35, 36, 38, 40, 41, 46, 48), caption cakupan terbaca. Catatan awal saya sempat salah baca dua baris padat sebagai "—" di kolom implied — **probe DOM membuktikan itu salah baca saya**: yang "—" adalah kolom AGE untuk Lightning Network (age null → "—", benar) dan Noble; nilai implied keduanya tampil ($40.7M dan $16M). Probe DOM 40 baris cocok persis dengan `board.json` (rank, TVL, 7d, age, implied) — screenshot dan kode sepakat penuh.

### Gate 8 — Math drawer + ringkasan rencana (hitung ulang independen) — PASS

- Math: 826,2M × 0,9868 × 0,7174 × 1,1000 = **$643.381.233 ≈ $643,4M** yang ditampilkan — cocok dalam pembulatan tampil. KECIL-1 v1 teratasi (dulu $647,8M vs $643,4M). Multiplier kini `toFixed(4)` di kode (`dashboard/app.js`).
- Ringkasan rencana Steakhouse dihitung dari langkah yang sama, bukan hardcode: hold 30 hari → weeks = ceil(30/7) = 5; gas = 3 + 8 + 2×5 + 4 = **$25** ✓; hands-on = 5 + 15 + 10×5 + 10 + 10 + 5 = **95 menit** ✓; capital $150 ✓. Rumus di `app.js:294-300` mencerminkan teks langkah 1–7.

### Gate 9 — Shot ke-4 vs RULES.txt — DINILAI AMAN (bukan cacat)

- RULES.txt baris 34: `screenshots/` menampung **3 sampai 4** gambar — gate mengizinkan 4 ✓
- RULES.txt baris 47 (prompt juri) menyebut tiga screenshot kanonik (board, detail, filtered); `judge-briefs.md §6` mencatat hal yang sama. Dossier membawa keempat gambar; contact sheet juri dibangun dari gambar-gambar dossier.
- Penilaian: bila harness merender semua gambar dossier, shot watchlist adalah bukti tambahan persis untuk kriteria #1 (40/40 dalam satu frame). Bila hanya 3 pertama yang dibaca, tidak ada yang hilang — ketiga shot lain tetap membawa perbaikan rank dan 5 langkah. Cover tetap 1-board.jpg. **Tidak ada risiko yang terukur; bukan cacat.**

## Daftar CACAT

Tidak ada cacat KRITIS atau SEDANG. Empat cacat KECIL, semuanya warisan/kosmetik:

### KECIL-1 — Isi langkah farm plan masih scaffolding per kategori (warisan v1, konten)
- **Bukti:** `dashboard/app.js` fungsi `farmPlan` (baris ~118-132) — langkah 1, 3, 5, 6, 7 adalah string statis yang sama untuk semua protokol; hanya langkah 2 yang bervariasi via `categoryAction` (nama/modal/chain/kategori) dan langkah 4 yang hold-nya mengikuti umur. Terkonfirmasi dari kode, bukan dari klaim.
- **Dampak:** layout kini menampilkan 5 langkah, tapi isi langkahnya generik. Ini tuas konten tersisa untuk kriteria #3 — bukan layout lagi.
- **Status:** tidak menghalangi submit (brief minta ≥4 langkah konkret dengan biaya+durasi dalam satu frame — terpenuhi dengan margin). Perbaikan ke depan: tulis langkah yang spesifik per protokol/kategori.

### KECIL-2 — Langkah 6–7 masih di bawah lipatan di shot detail (warisan v1, kosmetik)
- **Bukti:** `screenshots/2-detail.jpg` — langkah 6 baru mulai di tepi bawah frame; langkah 7 tidak terlihat. `check.mjs` mengukur visibleSteps = 5.
- **Dampak:** tidak ada — brief minta ≥4, terpenuhi 5. Menampilkan 7/7 butuh font lebih kecil atau shot khusus plan.

### KECIL-3 — Shot watchlist menyisakan ~110 px ruang kosong di bawah (baru, kosmetik)
- **Bukti:** baris terakhir berakhir 787,53 px dari frame 900 px (`check.mjs` WATCHLIST last row bottom).
- **Dampak:** kosmetik; yang penting (40/40 muat) terpenuhi.

### KECIL-4 — Chains hanya chain pertama di shot watchlist padat (baru, kosmetik)
- **Bukti:** `screenshots/4-watchlist.jpg` — kolom CHAINS menampilkan "Base +10", "Ethereum +14" (chain pertama + count); disengaja agar 40 baris muat (`app.js:221-222`). Shot board tetap menampilkan dua chain + count.
- **Dampak:** kosmetik; tidak ada informasi yang hilang secara material.

### Observasi (bukan cacat)
- Tombol "Farm plan" duduk rapat di tepi kanan frame 1440 px pada shot filtered — **identik di v1** (`git show aeec744:screenshots/3-filtered.jpg` dibandingkan langsung), layout warisan, teks tetap terbaca penuh. Bukan regresi v2.
- `BRIEF.md` menyebut `lib/format.ts` padahal repo hanya punya `lib/model.ts` — drift dokumen warisan v1, tanpa dampak fungsional.

## Skor mandiri per kriteria brief (1–5), v1 → v2

Kriteria dalam urutan brief (`judge-briefs.md §6`).

| # | Kriteria | v1 | v2 | Alasan |
|---|----------|----|----|--------|
| 1 | Working radar — 40/40 watchlist, ranking pre-token | 4 | **5** | 40/40 terverifikasi programatik (irisan slug) + shot ke-4 membuktikannya dalam satu frame; screenshot dan kode sepakat (probe DOM = board.json) |
| 2 | Value model — angka snapshot, math cocok | 4 | **5** | Math kini cocok persis ($643,38M ≈ $643,4M); pemisahan live/pre-token tidak berubah |
| 3 | Farm plans — langkah konkret + biaya + durasi | 2 | **4** | 5 dari 7 langkah terlihat dalam satu frame, tiap langkah Cost + Time, plus baris total yang dihitung dari langkah yang sama. Tetap 4, bukan 5: isi langkah masih scaffolding (KECIL-1) |
| 4 | Dashboard — sort/filter/detail, rank konsisten | 4 | **5** | Filtered view kini mempertahankan board rank (Fira #108) — celah konsistensi terakhir tertutup |
| 5 | It looks made — palet/spacing/type | 4 | **4** | Palet/type sama; drawer lebih padat, shot watchlist bersih — tidak ada kenaikan, tidak ada regresi |

**v2 tidak lebih jelek dari v1 di kriteria mana pun; #1, #2, #4 naik nyata, #3 naik dari 2 ke 4.**

## Rekomendasi

**Submit.** Tidak ada cacat KRITIS/SEDANG. Keempat KECIL di atas tidak membenarkan fixer sebelum submit — satu-satunya yang bernilai (KECIL-1, konten langkah yang lebih spesifik per protokol) adalah pekerjaan penulisan konten, bukan perbaikan cepat, dan risikonya (mengubah teks langkah yang sudah terverifikasi) lebih besar dari manfaatnya dalam satu putaran. Langkah berikut (parent): sim-judge v2 vs v1 (wajib), push, bundle (sesi baru + sesi penulis v1), submit sebelum 2026-12-14T10:00:00Z.
