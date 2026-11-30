# TEST REPORT — TOKEN LAUNCH RADAR v3 (token-radar-01)

- **Tanggal pengujian:** 30 Nov 2026, ~19:45–20:05 WIB
- **Penguji:** tester independen (uji ulang dari nol; bukan builder; tidak percaya laporan builder — semua angka di bawah diukur sendiri)
- **Repo yang diuji:** `~/workspace/makefun/token-radar/`, working tree: `M dashboard/app.css, dashboard/app.js, lib/model.ts, screenshots/2-detail.jpg, screenshots/4-watchlist.jpg`; `?? ANALYSIS_REPORT.md, BUILD_REPORT_v3.md` (belum commit — v3 belum di-push/submit)
- **Bounty:** token-radar-01 — "Build the best token launch radar" ($1.325; 1st $1.000, 2nd–5th $50, 6th–10th $25)
- **Entries close:** 2026-12-14T10:00:00Z (17:00 WIB)
- **Snapshot:** `~/workspace/makefun/token-radar-01-kit/input/snapshot.json` (758 protokol, as_of 2026-11-14, watchlist 40)
- **Otoritas penilaian:** `~/workspace/makefun/judge-briefs.md` §6 (dibaca seluruhnya sebelum menilai). Juri membaca **teks dossier PENUH (≤65.536 byte)** + 3 screenshot (board, detail, filtered).
- **Otorisasi:** otomasi penuh make.fun disetujui user 26 Nov 2026 22:22 WIB; persetujuan blanket 30 Nov 2026 07:32 WIB; user 30 Nov 2026 19:30 WIB memerintahkan "Jalankan semuanya" (revisi ini).
- **Verdict akhir: LAYAK SUBMIT** — lanjut ke sim-judge → push → bundle → submit. Tidak ada cacat KRITIS atau SEDANG; 6 cacat KECIL di bawah, semuanya kosmetik atau ketidaktepatan laporan builder, bukan cacat entry. Dua KECIL v2 (KECIL-1 scaffolding isi langkah, KECIL-2 hanya 5/7 langkah terlihat) **teratasi dan terverifikasi**; KECIL-3 v2 (ruang kosong watchlist) **belum** teratasi.

## Ringkasan eksekusi

| # | Perintah / tindakan | Hasil |
|---|---------------------|-------|
| 1 | Baca `BUILD_REPORT_v3.md`, `ANALYSIS_REPORT.md`, `judge-briefs.md §6`, `lib/model.ts` (diff vs v2), `dashboard/app.js`, `scripts/check.mjs` | Kontrak + ruang lingkup perubahan dipahami |
| 2 | `git status` / `git diff 424a10f --stat` | Hanya 3 file kode + 2 screenshot berubah vs v2 lokal |
| 3 | `MAKEFUN_OUTPUT_DIR=/tmp/tr-v3a` dan `/tmp/tr-v3b` + `diff -r` + `diff -r out` | Byte-identik; `out/` sama dengan build segar |
| 4 | Validasi `board.json` vs snapshot (script Node, parsing string langkah yang benar) | Semua gate board PASS (lihat Gate 3) |
| 5 | Salin repo ke `/tmp/tr-v2copy`, `git checkout 424a10f -- lib/model.ts dashboard/`, rebuild, bandingkan board v2 vs v3 | Ranking/model **0 perbedaan** (lihat Gate 4) |
| 6 | `node scripts/check.mjs --port 8121` | **CHECK PASSED**, visibleSteps 7, lastBottom 787,53 |
| 7 | Probe DOM Playwright `?shot=detail` Steakhouse vs `board.json` | **AGREE 7/7** (aksi + cost + time) |
| 8 | Probe DOM 10 protokol lintas kategori (70 langkah) vs `board.json` | **AGREE 70/70** |
| 9 | Hitung ulang plan summary + math drawer + caption watchlist | Semua cocok (dengan 2 catatan definisi, KECIL-4/KECIL-6) |
| 10 | `node scripts/shoot.mjs` 2× ke `/tmp/shoot-v3a`, `/tmp/shoot-v3b` + `sha256sum` | **4/4 byte-identik** dengan commit dan antar ulangan |
| 11 | Baca visual `screenshots/2-detail.jpg` + `4-watchlist.jpg` sebagai gambar | 7/7 langkah + plansum + math penuh; 40/40 baris + caption terbaca |
| 12 | `grep` nama protokol di `lib/model.ts` + `dashboard/app.js`; cek kondisional langkah 5 | 0 hardcode; langkah 5 kondisional di 226/226 baris |

Catatan metodologi: klaim remote commit v2 `6c80f9eb` **tidak ada di repo lokal** (`git show` gagal) — perbandingan model/ranking v2 vs v3 dilakukan terhadap commit v2 lokal `424a10f` (TEST_REPORT v2, LAYAK SUBMIT) dengan rebuild model v2 di salinan `/tmp`, bukan dengan mengutip laporan builder. Repo tidak diubah selama pengujian (semua build/shoot ke `/tmp`).

## Tabel verifikasi per klaim builder

| # | Klaim builder | Hasil ukur sendiri | Verdict |
|---|---------------|--------------------|---------|
| 1 | `main.ts` → 758 protokol, 226 baris, 0 boardIssue; deterministik 2 run byte-identik | `758 protocols, 40 on the watchlist, 226 rows scored (186 early, 24 live set aside)`; `diff -r /tmp/tr-v3a /tmp/tr-v3b` bersih; `diff -r out /tmp/tr-v3a` bersih; `board.json` sha256 `99a849f6…` sama di `out/` dan kedua build segar; `dossier.json` sha256 `1e097a83…` sama; main exit 0 = gate `boardIssue` lolos | **PASS** |
| 2 | `check.mjs` — CHECK PASSED; visibleSteps 7 (v2: 5); watchlist last row bottom ≤ 900; 0 console error | CHECK PASSED (port 8121). BOOT rows 226/topImplied 643369166; DETAIL steps 7, **visibleSteps 7**; FILTERED 14 rows; SORT Steakhouse → Shift DeFi rank 32; SANDBOX 643369166 → 1072281944; LIVE 24 rows; SHOT watchlist 40/40; **lastBottom 787,53125**; 0 console/page/request error di semua mode | **PASS** |
| 3 | Distinctness (226 baris): S1 226, S2 226, S3 203, S4 217, S5 216, S6 71, S7 226; langkah 20–600 karakter; rank 1–226; implied monoton turun; rank 1 Steakhouse $643.369.166, rank 40 Tulipa Capital | Diukur dari `board.json` (string langkah penuh, bukan `.action` — `farm_steps` adalah string render): **S1 226, S2 226, S3 203, S4 217, S5 216, S6 71, S7 226 — sama persis**. Panjang aksi 63–122 karakter, string langkah penuh 101–173 karakter (dalam 20–600). Rank persis 1..226 masing-masing sekali; implied monoton turun; 40/40 slug watchlist hadir; rank 1 Steakhouse Financial 643369166; rank 40 Tulipa Capital 11709658; rank 226 Monarq 780968; **226/226 rencana berbeda total**. (Catatan: bila hanya bagian aksi S4 yang dihitung, distinct-nya 216 — angka 217 builder benar untuk string langkah penuh karena cost `$150/$100 locked` ikut membedakan.) | **PASS** |
| 4 | Model/ranking TIDAK berubah vs v2 | `scoreProtocol` byte-identik vs `424a10f`; `TUNING` identik (baseMultiple 0,3, growthWeight 0,6, dst.); `git diff 424a10f -- lib/model.ts` hanya menyentuh `farmPlan`/`weeklyAction`/call-site. Rebuild model v2 di `/tmp/tr-v2copy` → bandingkan board: **implied diffs 0, rank diffs 0**; rank 1/40/226 v2 = Steakhouse / Tulipa / Monarq, sama dengan v3 | **PASS** |
| 5 | Drawer vs board.json AGREE 7/7 untuk Steakhouse | Probe DOM Playwright `?shot=detail`: 7/7 aksi + cost + time identik (setelah normalisasi pemisah `.`/`·` render). Diperluas ke 10 protokol lintas kategori (Risk Curators, Onchain Capital Allocator, CDP, RWA, Dexs, Collateral Markets, Chain, Payments, Restaking, Stablecoin Wrapper — termasuk Lightning Network yang age-null): **AGREE 70/70**. 0 console error | **PASS** |
| 6 | Plan summary "7 steps · $150 capital · ≈$25 gas · 30-day hold · ~95 min hands-on" | Dari DOM drawer Steakhouse: teks persis itu. Hitung ulang independen: hold 30 → weeks = ceil(30/7) = **5**; gas = 3 + 8 + 2×5 + 4 = **$25**; hands-on = 5 + 15 + 10×5 + 10 + 10 + 5 = **95 menit**; capital $150 (tier TVL $2,75B). Rumus di `app.js` memakai angka langkah yang sama, bukan hardcode | **PASS** |
| 7 | Dossier text < 65.536 byte; dashboard ≤ 64 KB; 0 http(s):// di file dashboard | Dossier text: **41.719 byte** (41.616 karakter — lihat KECIL-5 soal angka builder) < 65.536 ✓. Dashboard total **41.450 byte** ≤ 64 KB ✓ (app.css 11.521 + app.js 25.407 + index.html 4.522). `grep -rnE 'https?://' dashboard/ lib/ main.ts` = **0 temuan** | **PASS** |
| 8 | Re-shoot ke /tmp — 4 shot 1440×900 JPEG ≤512 KiB; sha256 sama dengan commit; ulangi sekali untuk determinisme | Dua re-shoot (`/tmp/shoot-v3a`, `/tmp/shoot-v3b`, port 8123/8124): ukuran 136/132/129/203 KiB, semua 1440×900 JPEG, **4/4 byte-identik dengan `screenshots/` yang di-commit DAN antar ulangan** (sha256: 1-board `ae43581b…`, 2-detail `2efa2619…`, 3-filtered `a8fdff0e…`, 4-watchlist `0bc15926…`). Hanya 2-detail + 4-watchlist yang berubah vs v2 (git status mengonfirmasi 1-board/3-filtered tak berubah) | **PASS** |
| 9 | Visual 2-detail.jpg: 7 langkah + cost/time + plansum + math terlihat penuh, tanpa teks terpotong; 4-watchlist.jpg: caption + 40 baris | 2-detail: ketujuh langkah tampil penuh dengan Cost + Time (langkah 7 berakhir ~y=880/900), plansum "7 steps · $150 capital · ≈$25 gas · 30-day hold · ~95 min hands-on" terbaca, math block lengkap (TVL $2,75B × 0,30 = $826,2M; ×0,9868; ×0,7174; ×1,1000; = $643,4M), kv grid 3×2 lengkap — **tidak ada teks terpotong**. 4-watchlist: 40/40 baris terbaca dengan board rank (#1–#48 tak berurutan), caption "combined implied $2.89B · median age 535 days" terbaca penuh | **PASS** |
| 10 | Kejujuran konten: tidak mengarang fakta di luar snapshot; langkah 5 kondisional; 0 nama protokol hardcode | `grep` 9 nama protokol (Steakhouse, Gauntlet, Veda, USDD, Upshift, Nonce Capital, Tulipa, Monarq, Lightning Network) di `lib/model.ts` + `dashboard/app.js` = **0**. Semua variasi berasal dari kategori/chain/TVL/umur/tanggal snapshot (`as_of` 2026-11-14). Langkah 5 mengandung "check whether" di **226/226** baris; 0 langkah mengklaim program points ada ("points program/earns points/awards" = 0). Varian age-null (11 baris) memakai kalimat generik yang benar, bukan umur karangan. Teks `farmPlan`/`weeklyAction` ada di teks dossier (juri membacanya) | **PASS** |
| 11 | Skor per kriteria §6 (v3 vs v2) | Lihat tabel skor di bawah | — |

## Hasil tiap gate (detail)

### Gate 1 — `check.mjs` — PASS
Output lengkap (port 8121): BOOT 226 rows/topImplied 643369166; DETAIL open, 7 steps, visibleSteps **7**; FILTERED 14; SORT rankAfter 32; SANDBOX naik; LIVE 24; SHOT board/detail/filtered/watchlist semua boot; WATCHLIST lastBottom **787,53125**; CHECK PASSED; 0 error.

### Gate 2 — Determinisme — PASS
Dua build segar byte-identik; `out/` identik dengan build segar (sha256 board `99a849f6…`, dossier `1e097a83…`).

### Gate 3 — `board.json` vs snapshot — PASS
226 baris, rank 1..226, implied monoton turun, 40/40 watchlist, rank 1 Steakhouse $643.369.166, rank 40 Tulipa Capital, rank 226 Monarq. Distinctness langkah penuh sesuai tabel di atas.

### Gate 4 — Model/ranking vs v2 — PASS
`scoreProtocol` + `TUNING` identik vs `424a10f`; rebuild v2 di `/tmp` → 0 perbedaan implied maupun rank di semua 226 baris.

### Gate 5 — Drawer vs board — PASS
Steakhouse 7/7; sampel 10 protokol lintas kategori 70/70 (aksi + cost + time identik). Implementasi ganda `farmPlan` (model.ts + app.js) sepakat penuh pada sampel yang diuji, termasuk baris age-null.

### Gate 6 — Dossier/dashboard — PASS
Teks dossier 41.719 byte < 65.536; dashboard 41.450 byte ≤ 64 KB; 0 `http(s)://` di `dashboard/`, `lib/`, `main.ts`.

### Gate 7 — Screenshot — PASS
4/4 byte-identik dengan commit dan antar dua re-shoot; 1440×900; ≤512 KiB.

### Gate 8 — Math + summary — PASS
Math drawer: 826.194.449 × 0,9868 × 0,7174 × 1,1 = 643.376.911 (hitung ulang dari multiplier tampil 4 desimal) vs board 643.369.166 — selisih 0,0012% karena pembulatan tampil, sama seperti v2 (lihat KECIL-6). Summary gas $25 / hands-on 95 menit cocok hitungan ulang. Caption watchlist: combined implied $2,89B cocok (jumlah 40 baris = $2,89B); median age lihat KECIL-4.

### Gate 9 — Scope diff — PASS
`git diff 424a10f` (kode): hanya `farmPlan`/`weeklyAction`/call-site di `lib/model.ts` + `dashboard/app.js`, pengetatan CSS drawer, label kv, dan caption watchlist. Tidak ada perubahan model, ranking, `main.ts`, `vendor/`, atau struktur dossier.

## Daftar CACAT

Tidak ada cacat KRITIS atau SEDANG.

### KECIL-1 — Langkah 3 masih generik untuk 24 baris / 9 kategori (konten)
- **Bukti:** `board.json` — 24 baris memakai teks fallback S3 v2 yang sama persis ("Do one qualifying action every week — a deposit, a borrow, a swap or a vote…"), kategori: Chain, Payments, CeDeFi, Basis Trading, Liquidity Manager, Governance Incentives, Anchor BTC, Crypto Card Issuer, Decentralized BTC. S3 menyebut nama protokol di 202/226 baris.
- **Dampak:** kecil — langkah itu tetap konkret (aksi mingguan + cost/time) dan baris yang dinilai juri di screenshot (Steakhouse) spesifik penuh; tapi 10,6% rencana masih punya satu langkah generik, dan cabang fallback ini terlihat di teks dossier yang dibaca juri.
- **Status:** tidak menghalangi submit. Perbaikan (tambah cabang kategori) adalah pekerjaan kecil, tapi mengubah teks langkah yang sudah terverifikasi — tidak sebanding risikonya menjelang submit.

### KECIL-2 — Langkah 6 tidak pernah menyebut nama protokol; kalimat builder soal ini tidak akurat (konten/laporan)
- **Bukti:** `board.json` — S6 memuat nama protokol di **1/226** baris (insidental). Isinya hanya modal + chain ("…unwind the $150 position on Base…"). Klaim di BUILD_REPORT_v3.md "Sisa kelemahan" bahwa S6 "tetap menyebut modal + chain + nama protokol" **salah** untuk nama protokol. Distinctness S6 = 71 (kombinasi modal×chain) sudah dilaporkan builder dengan jujur.
- **Dampak:** kecil — drawer menampilkan nama protokol di header, dan S6 tetap konkret (rencana exit + modal + chain + cost/time). Yang salah adalah kalimat laporan builder, bukan entry-nya.
- **Status:** tidak menghalangi submit; perbaiki kalimatnya bila BUILD_REPORT disentuh lagi.

### KECIL-3 — Ruang kosong ~112 px di bawah baris terakhir shot watchlist MASIH ada (warisan v2, kosmetik)
- **Bukti:** `check.mjs` WATCHLIST last row bottom **787,53 px** dari frame 900 px — sama persis dengan v2. Caption baru berisi data, tapi diletakkan di **atas** (baris caption), bukan mengisi ruang bawah.
- **Dampak:** kosmetik; 40/40 muat tetap terpenuhi. Klaim ANALYSIS_REPORT bahwa perbaikan C "mengisi ~110 px kosong" tidak terjadi secara visual — ruangnya tetap kosong, hanya caption atas yang kini membawa data.
- **Status:** tidak menghalangi submit.

### KECIL-4 — "Median age 535 days" memakai upper median, bukan median standar (definisi)
- **Bukti:** 40 baris watchlist, 38 umur diketahui (Lightning Network + Noble age null), terurut di tengah: …, 488, **535**, … Median standar = (488+535)/2 = **511,5 hari**; kode memakai `wAges[Math.floor(38/2)]` = indeks 19 = **535**. Konvensi yang sama dipakai dashboard untuk median 7d change, jadi konsisten internal.
- **Dampak:** kecil — angka di caption dapat dipertahankan dari kode, tapi pembaca yang menghitung ulang secara standar mendapat 511,5. Bukan kesalahan data (umur-umur individual benar).
- **Status:** tidak menghalangi submit.

### KECIL-5 — Angka "41.616 byte" dossier di laporan builder adalah jumlah karakter, bukan byte (laporan)
- **Bukti:** `dossier.json` text: 41.616 karakter, **41.719 byte** UTF-8 (karakter `—` dkk.). Keduanya < 65.536, jadi gate tetap lolos dengan margin ~24 KB.
- **Dampak:** tidak ada pada entry; hanya ketidaktepatan satuan di laporan builder.
- **Status:** bukan cacat entry.

### KECIL-6 — Math tampil memakai multiplier 4 desimal (pembulatan tampil, warisan v2)
- **Bukti:** 826.194.449 × 0,9868 × 0,7174 × 1,1000 = 643.376.911 vs implied board 643.369.166 (selisih 7.745; 0,0012%) — multiplier internal punya presisi lebih dari 4 desimal yang ditampilkan.
- **Dampak:** tidak ada — sama seperti v2, dan tampilan "$643,4M" cocok dalam pembulatan.
- **Status:** observasi, bukan cacat.

### Observasi (bukan cacat)
- Baris 11 shot detail ("OpenTrade", kolom CHAINS "Avalanche, Ethereum +1") wrap ke 2 baris di latar belakang board — kosmetik latar, teks tetap terbaca; bukan regresi v3 (layout board tak berubah).
- Tier modal $250 (TVL ≥ $5B) tidak pernah terpakai: TVL pre-token terbesar $2,75B — modal yang muncul hanya $50/$100/$150. Bukan cacat; tier itu warisan model v2.
- S4 bila dihitung dari bagian aksi saja distinct-nya 216, bukan 217 — angka builder 217 benar untuk string langkah penuh (cost ikut membedakan). Bukan selisih.

## Skor mandiri per kriteria brief (1–5), v2 → v3

Kriteria dalam urutan brief (`judge-briefs.md §6`).

| # | Kriteria | v2 | v3 | Alasan |
|---|----------|----|----|--------|
| 1 | Working radar — 40/40 watchlist, ranking pre-token | 5 | **5** | Tidak berubah; caption watchlist kini membawa combined implied $2,89B + median age (terverifikasi dari snapshot) |
| 2 | Value model — angka snapshot, math cocok | 5 | **5** | `scoreProtocol` + TUNING byte-identik vs v2; rebuild v2 → 0 perbedaan implied/rank; math drawer cocok dalam pembulatan tampil |
| 3 | Farm plans — langkah konkret + biaya + durasi | 4 | **5** | 7/7 langkah terlihat dalam satu frame (v2: 5) DAN isi kini spesifik per protokol pada baris yang dinilai juri dan 226/226 rencana berbeda (S1 1→226, S3 1→203, S5 1→216, S7 1→226); tiap langkah Cost + Time; drawer sepakat 70/70 dengan board. Sisa: S3 generik di 24 baris dan S6 tanpa nama protokol (KECIL-1/KECIL-2) — tidak cukup untuk menahan skor, karena tiap rencana tetap memberi 7 langkah konkret bercost/time dan baris detail yang dilihat juri spesifik penuh |
| 4 | Dashboard — sort/filter/detail, rank konsisten | 5 | **5** | Tidak berubah; sort/filter/sandbox/live semua PASS di check.mjs |
| 5 | It looks made — palet/spacing/type | 4 | **4** | Drawer lebih rapat tapi tetap 13/12 px dan palet sama; tidak ada kenaikan, tidak ada regresi (ruang kosong watchlist tetap ada, KECIL-3) |

**v3 tidak lebih jelek dari v2 di kriteria mana pun; #3 naik dari 4 ke 5 — tepat pada tuas yang ditunjuk arah revisi brief ("≥4 langkah konkret dengan biaya+waktu DALAM SATU frame").**

## Rekomendasi

**Submit.** Tidak ada cacat KRITIS/SEDANG. Keenam KECIL di atas tidak membenarkan fixer sebelum submit — satu-satunya yang bernilai konten (KECIL-1, cabang kategori S3 untuk 9 kategori tersisa) mengubah teks langkah yang sudah terverifikasi 70/70 dan hanya menyentuh 1 langkah dari 24 baris, dengan manfaat yang tidak terlihat di 3 screenshot juri (detail shot memakai Steakhouse yang sudah spesifik). Langkah berikut (parent): sim-judge v3 vs v2, push via PAT, bundle, submit sebelum 2026-12-14T10:00:00Z (17:00 WIB). Perbaiki kalimat BUILD_REPORT_v3.md soal S6 (KECIL-2) dan soal ruang kosong watchlist (KECIL-3) bila dokumen itu disentuh lagi — bukan blocker.
