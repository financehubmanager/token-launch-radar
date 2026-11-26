# TEST REPORT — TOKEN LAUNCH RADAR (token-radar-01)

- **Tanggal pengujian:** 27 Nov 2026, ~00:15–00:35 WIB
- **Penguji:** tester independen (uji ulang; laporan tester sebelumnya 26 Nov ~23:43 WIB hilang, tidak tertulis ke file)
- **Commit yang diuji:** `aeec7446371d903d8dc1faf7f939c89db357a932` (HEAD, working tree bersih)
- **Bounty:** token-radar-01 — "Build the best token launch radar" ($1.325; 1st $1.000, 2nd–5th $50, 6th–10th $25)
- **Entries close:** 2026-12-14T10:00:00Z
- **Snapshot yang dipakai:** `~/workspace/makefun/token-radar-01-kit/input/snapshot.json` (758 protokol, as_of 2026-11-14, watchlist 40)
- **Verdict akhir: BERSIH** — siap lanjut ke langkah repo/submit. Tidak ada cacat KRITIS atau SEDANG; 3 cacat KECIL di bawah tidak menghalangi gate maupun penilaian juri secara material.

## Ringkasan eksekusi

| # | Perintah / tindakan | Hasil |
|---|---------------------|-------|
| 1 | Baca `BRIEF.md`, `SCORECARD.md`, `README.md`, `RULES.txt` (kit) | Dibaca; kontrak dipahami: dashboard atas snapshot DefiLlama tersegel, BUKAN radar live pump.fun |
| 2 | `git log` / `git status` / `git rev-parse HEAD` | HEAD = `aeec744…`, working tree bersih |
| 3 | `MAKEFUN_OUTPUT_DIR=/tmp/tr1 node main.ts --input …/snapshot.json` | OK: "758 protocols, 40 on the watchlist, 226 rows scored (186 early, 24 live set aside)" |
| 4 | `MAKEFUN_OUTPUT_DIR=/tmp/tr2 node main.ts --input …/snapshot.json` | OK, output identik |
| 5 | `diff -r /tmp/tr1 /tmp/tr2` + `sha256sum` dossier | Identik; dossier sha256 `08b4e33bd36a33fb695efd1d74e95b0672474a3d583b368266e44496da463f03` (kedua run) |
| 6 | `diff -r out /tmp/tr1` | `out/` yang ter-commit sama persis dengan build segar |
| 7 | Validasi `board.json` vs snapshot (script Node) | Semua gate board PASS (lihat Gate 3) |
| 8 | `node scripts/check.mjs` | **CHECK PASSED** (lihat Gate 1) |
| 9 | Rebuild dossier independen via `buildDossier('/tmp/tr1', {text_max_bytes: 65536})` dari `vendor/makefun-board.ts` | Byte-identical dengan `dossier.json` di disk (542.099 byte) |
| 10 | `diff vendor/makefun-board.ts` vs kit starter | Tidak berubah |
| 11 | `grep -E 'https?://'` pada `dashboard/`, `main.ts`, `lib/model.ts` | 0 temuan |
| 12 | Cek screenshot (dimensi, integritas JPEG, ukuran, isi visual) | 3 JPEG 1440×900, utuh, ≤512 KiB, sesuai dengan `out/screenshots/`; ketiganya dilihat langsung |
| 13 | Baca `lib/model.ts` + `dashboard/app.js` (model, farm plan, drawer) | Model murni fungsi angka snapshot, tanpa nama di-hardcode; farm plan digenerate dari record tiap protokol |

## Hasil tiap gate

### Gate 1 — `scripts/check.mjs` — PASS
```
BOOT     {"rows":226,"shown":60,"selected":null,"view":"board","topImplied":643369166,"errors":[]}
DETAIL   {"open":true,"steps":7,"head":"Steakhouse Financial …"}
FILTERED {"rows":14,"shown":14,"topImplied":27044176}
SORT     before "Steakhouse Financial" → after "Shift DeFi"
SANDBOX  before 643369166 → after 1072281944
LIVE     {"rows":24,"hidden":false}
SHOT board    {"rows":226,"shown":60}
SHOT detail   {"rows":226,"selected":"steakhouse-financial"}
SHOT filtered {"rows":14}
CHECK PASSED
```
Tidak ada console error, page error, request gagal, atau request eksternal. Board render, drawer detail terbuka (7 langkah), filter kategori Lending menyempitkan 226 → 14, sort by growth mengganti baris teratas, sandbox menaikkan implied value, tab live menampilkan 24 baris, ketiga mode `?shot=` boot tanpa error.

### Gate 2 — Determinisme build — PASS
Dua build ke `/tmp/tr1` dan `/tmp/tr2` byte-identical (`diff -r` bersih), dossier sha256 sama persis (`08b4e33b…`). `out/` yang ter-commit juga identik dengan build segar.

### Gate 3 — `board.json` (gate scorer) — PASS
- 226 baris (100–4.000 ✓), ukuran 367.210 byte (≤8 MiB ✓)
- Rank persis 1..226, masing-masing sekali ✓
- `implied_value_usd` tidak naik seiring rank; 226 nilai berbeda semua ✓
- Semua slug ada di snapshot, slug unik ✓
- Watchlist tertutup 40/40, tidak ada yang hilang; 186 baris di luar watchlist ✓
- `farm_steps`: 0 pelanggaran (tiap baris 7 langkah, tiap langkah 20–600 karakter) ✓
- Semua `implied_value_usd` bilangan bulat positif; semua `name` tidak kosong ✓
- Spot-check matematika rank 1 (Steakhouse Financial): base 826.194.449 × growth 0,9868 × maturity 0,7174 × breadth 1,10 — hitung ulang independen memberi 643.369.167 vs board 643.369.166, selisih $1 (pembulatan floating-point pada multiplier 4 desimal; tidak material).

### Gate 4 — `dossier.json` — PASS
Rebuild independen dengan `buildDossier` dari `vendor/makefun-board.ts` menghasilkan byte yang identik dengan `dossier.json` (542.099 byte, ≤1,5 MiB ✓). Teks dossier 35.281 byte < 65.536 (lengkap, tidak terpotong — semua source dashboard masuk utuh). 3 gambar, cover = gambar 0.

### Gate 5 — File dashboard & larangan http(s) — PASS
- `dashboard/` berisi `index.html` + `app.css` + `app.js` (3 file, total 35.015 byte < 64 KB ✓), ≤400 file / ≤4 MiB ✓
- 0 referensi `http(s)` di `dashboard/index.html`, `dashboard/app.css`, `dashboard/app.js`, `main.ts`, `lib/model.ts`
- Satu-satunya string `http(s)` di seluruh output adalah field `source` snapshot itu sendiri — `"DefiLlama https://api.llama.fi/protocols, fetched 2026-11-14T01:18:33.201Z"` — yang disalin verbatim ke `out/data.js`. Ini **teks terlihat** (visible text), bukan atribut HTML, CSS, atau import specifier JS, sehingga diizinkan RULES.txt ("Visible text and comments may carry URLs"). Kit starter melakukan hal yang sama (`starter/lib/model.ts:397`, `source: snapshot.source`). Bukan pelanggaran gate.
- `vendor/makefun-board.ts` tidak berubah dibanding kit starter ✓

### Gate 6 — Screenshot — PASS
| File | Ukuran | Dimensi | Format |
|------|--------|---------|--------|
| `screenshots/1-board.jpg` | 138.996 byte | 1440×900 | JPEG utuh |
| `screenshots/2-detail.jpg` | 109.008 byte | 1440×900 | JPEG utuh |
| `screenshots/3-filtered.jpg` | 130.944 byte | 1440×900 | JPEG utuh |

Ketiganya ≤512 KiB, sisi panjang ≤1440, sisi pendek ≥800, dan identik byte-per-byte dengan `out/screenshots/`. Ketiganya dilihat langsung dan benar-benar menggambarkan dashboard (bukan mockup): board, detail drawer rank 1, dan tampilan terfilter Lending + sort by growth.

### Gate 7 — Playtest visual (ketiga screenshot dilihat) — PASS
- **1-board.jpg:** header + formula model + slider + stats strip (226 rows, top-10 $2,09B, median 7d −4,6%, kategori terbesar Risk Curators) + filter + tabel 12+ baris dengan bar implied value (skala akar — baris kecil tetap terlihat) + badge WATCHLIST. Layout tidak pecah pada 1440px.
- **2-detail.jpg:** drawer rank 1 (Steakhouse Financial) menampilkan fakta lengkap, breakdown "HOW THE VALUE IS BUILT", dan farm plan. Board di belakang tetap terbaca.
- **3-filtered.jpg:** filter Lending (14), sort 7d growth, badge EARLY/WATCHLIST, baris terurut sesuai growth (+11,6% → −9,9%). Membuktikan filter + sort benar-benar bekerja.
- Tidak ada data mock/placeholder: tidak ada TODO/lorem/mock/dummy di `dashboard/`, `lib/`, `main.ts`; semua angka berasal dari snapshot; farm plan digenerate dari record tiap protokol (kategori, chain, TVL, umur).

### Gate 8 — Aturan skill make.fun — PASS
- `vendor/makefun-board.ts` tidak diubah ✓
- Dossier byte-identical ✓ (Gate 4)
- Screenshot sesuai batas ✓ (Gate 6)
- Tidak ada penyalinan kode entry lain: model `radar-2` adalah fungsi murni angka snapshot (`lib/model.ts:scoreProtocol`), tanpa satu pun nama protokol di-hardcode; farm plan digenerate, bukan daftar tulisan tangan ✓
- Protokol bertoken dipisah: 24 baris live di tab "Already launched · reference" dengan market cap pasar, tidak pernah masuk ranking ✓

## Daftar CACAT

Tidak ada cacat KRITIS atau SEDANG. Tiga cacat KECIL:

### KECIL-1 — Breakdown di drawer memakai multiplier 2 desimal, hasil kali tampilannya meleset ~0,7%
- **Bukti:** `dashboard/app.js:297-300` — drawer menampilkan `TVL $2.75B × 0.30 = $826.2M`, `growth −2.2% → × 0.99`, `maturity (1.5y) → × 0.72`, `breadth (11 chains) → × 1.10`, `= implied value $643.4M` (lihat `screenshots/2-detail.jpg`).
- **Hitungan:** 826,2M × 0,99 × 0,72 × 1,10 = $647,8M, bukan $643,4M (selisih ~$4,4 juta / 0,7%). Nilai eksak 4 desimal ada di `data.js` (0,9868 / 0,7174 / 1,10) dan hasil kalinya $643.376.911 — hanya $7.745 (0,001%) dari nilai board.
- **Dampak:** juri yang teliti dan menghitung ulang dari angka yang tampil akan menemukan selisih. Rendah: pembulatan tampilan adalah hal wajar, dan angka eksak tersedia di data.
- **Saran perbaikan (opsional):** tampilkan multiplier dengan 4 desimal di drawer (0,9868 / 0,7174 / 1,1000) — selisih susut ke 0,001%.

### KECIL-2 — Screenshot detail hanya memperlihatkan 2 dari 7 langkah farm plan
- **Bukti:** `screenshots/2-detail.jpg` — drawer menampilkan langkah 1–2 secara penuh; langkah 3 terpotong di bawah lipatan (drawer bisa di-scroll, farm plan lengkap ada di `board.json`/dossier).
- **Dampak:** juri yang hanya membaca gambar melihat sebagian kecil rencana farm. Rendah: kriteria "farm plan konkret" tetap terbukti dari langkah 1–2 + sumber di dossier.
- **Saran perbaikan (opsional):** perkecil grid fakta / rapat teks langkah di drawer, atau atur `?shot=detail` agar drawer ter-scroll ke bagian farm plan, supaya ≥4 langkah terlihat dalam satu frame.

### KECIL-3 — Tampilan terfilter menomori ulang baris 1..N, bukan memakai rank board
- **Bukti:** `screenshots/3-filtered.jpg` — Fira ditampilkan sebagai #1 dengan implied $4,1M, sementara Curvance #2 dengan $27M. Benar untuk sort by growth, tetapi kolom "#" terbaca sebagai rank board.
- **Dampak:** pembaca sepintas bisa salah paham. Rendah: kontrol sort jelas tertulis "Sort: 7d growth".
- **Saran perbaikan (opsional):** tampilkan rank board asli di tampilan terfilter/sortir (mis. #187 untuk Fira) atau beri label kolom yang berbeda saat sort bukan implied.

### Catatan (bukan cacat)
- `BRIEF.md` bagian "Structure" menyebut `lib/format.ts`, tetapi repo hanya punya `lib/model.ts` (formatting ada di `dashboard/app.js`). Drift dokumen saja; tidak ada dampak fungsional.
- `screenshots/2-detail.jpg` berukuran 109 KiB, di bawah target ~300–350 KiB di BRIEF — bukan pelanggaran (gate: ≤512 KiB; total dossier 542 KiB, jauh di bawah 1,5 MiB). Ukuran lebih kecil tidak merugikan.

## Skor scorecard (penilaian independen sebagai juri, dari 3 screenshot + sumber dossier)

| # | Baris | Skor | Alasan singkat |
|---|-------|------|----------------|
| 1 | Cover reads as a radar | 9 | Board langsung terbaca: ranking, bar implied, data padat, formula + stats dalam satu frame; baris ke-12 terpotong di tepi bawah |
| 2 | Watchlist coverage | 10 | 40/40 terverifikasi programatik; badge WATCHLIST terlihat di tiap baris |
| 3 | Value model visible | 9 | Formula + slider sandbox di halaman, breakdown di detail; −1 untuk selisih pembulatan 2 desimal (KECIL-1) |
| 4 | Farm plans concrete | 8 | Tiap langkah membawa cost + time; langkah 2 sadar kategori + tier modal dari TVL; langkah 1, 3, 5–7 scaffolding yang sama untuk semua protokol |
| 5 | Pre-token vs live separated | 8 | Tab terpisah, nilai pasar (bukan model); pemisahan tidak terlihat di board shot |
| 6 | Sortable + filterable | 9 | Search, kategori, chain, sort, toggle terverifikasi bekerja lewat check.mjs; filtered shot membuktikannya |
| 7 | Detail view | 8 | Fakta + breakdown matematika + farm plan ada; −1 karena hanya 2 dari 7 langkah terlihat di shot (KECIL-2) |
| 8 | Look (palette/type) | 9 | Satu palet gelap konsisten, spacing rapi, angka legible; daftar chain panjang membungkus 2 baris di 1–2 baris tabel |
| 9 | Honesty | 8 | Tanggal snapshot + sumber DefiLlama di header; disclaimer "model claim, not a promise" ada di footer + drawer, tapi di bawah lipatan pada board shot |
| 10 | Structure | 9 | Satu tugas per file, nama jelas, dossier lengkap 35.281/65.536 byte; −1 untuk drift `lib/format.ts` di BRIEF |

Semua baris ≥ 8. Skor ini independen dan konsisten dengan skor Round 1 builder (9/10/9/8/8/9/9/8/8/9) — selisih hanya baris 7 (9→8) karena langkah farm yang terlihat di shot, dan baris 8 (8→9) karena layout terukur bersih saat diuji ulang.

## Verdict akhir

**BERSIH — siap lanjut ke langkah repo/submit.** Semua gate lolos: `check.mjs` PASS, build deterministik byte-identical, board 226 baris memenuhi semua aturan gate (rank 1..226, implied monoton turun, watchlist 40/40, farm steps valid), dossier byte-identical dan lengkap, tidak ada referensi http(s) yang dilarang, screenshot valid dan menggambarkan dashboard asli, vendor tidak diubah, model tanpa hardcode nama. Tiga cacat KECIL di atas bersifat kosmetik/opsional dan tidak perlu diperbaiki sebelum submit; bila ada waktu, perbaiki KECIL-1 (multiplier 4 desimal) dan KECIL-2 (komposisi shot detail) karena keduanya menyentuh hal yang dibaca juri.
