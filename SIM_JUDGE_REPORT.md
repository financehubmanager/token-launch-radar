# SIM-JUDGE REPORT — token-radar-01

- Model proxy: gemini-3-flash-preview (Gemini; BUKAN juri asli z-ai/glm-5.3-flash — sinyal RELATIF, bukan prediksi rank)
- NEW: /home/hatch/workspace/makefun/token-radar
- OLD: /tmp/token-v1-old
- Panggilan Gemini: 2 (max 8/run) | token total: 18458
- Panel win rate NEW: 1.00 (1.0/1 duel)

## Verdict: WORTH SUBMIT

new beats old and wins a majority of the panel; submit, then keep the reasons below for the next round

## Duel

### NEW vs OLD

- call order NEW-first: winner NEW margin +2, deciding criterion #2; reason: Entry A is the more complete submission, specifically demonstrating the 'Already launched' reference list required by the criteria. While both share the same high-quality visual design and core logic, Entry A's additional code and screenshots prove a deeper implementation of the protocol separation and reference data.
  - k1: tie — Both entries correctly display the 226 protocols and 40/40 watchlist from the snapshot.
  - k2: A — Entry A demonstrates a fully functional 'Already launched' reference list with specific columns (Price, FDV), fulfilling the separation requirement more completely.
  - k3: tie — Both provide concrete, multi-step farm plans in the protocol detail views.
  - k4: A — Entry A shows more comprehensive dashboard views, including the reference list layout which differs from the main board.
  - k5: tie — Both use an identical, well-executed custom dark radar theme with consistent spacing and typography.
- call order OLD-first: winner NEW margin +1, deciding criterion #4; reason: Entry B is slightly superior as a dashboard because it includes a 'Full Protocol Index' view which provides a more comprehensive overview of the data compared to Entry A's standard filtered view. The slightly larger codebase in B supports this additional functionality while maintaining the same high-quality aesthetic.
  - k1: tie — Both entries correctly display the 226 protocols from the snapshot and rank them by implied value.
  - k2: tie — Both implement the dynamic value model with adjustable sliders and separate pre-token from launched protocols.
  - k3: tie — Both provide concrete farm plans with steps, costs, and durations in the protocol detail view.
  - k4: B — Entry B includes an additional 'Full Protocol Index' view, making the dashboard more comprehensive than Entry A's simple filtered view.
  - k5: tie — Both entries use an identical, high-quality custom radar-terminal theme with consistent spacing and typography.
- **hasil duel: NEW (avg margin +1.5)**

## Framing yang direplikasi (RULES.txt kit, dossier-view/v1)

- Contact sheet: cover di atas muat 768x480, sisanya sebaris di bawah di sel kecil (140px), tidak pernah diperbesar; satu JPEG per entry.
- Outline: outline.txt bila ada, else teks dossier.json dipotong ~3.500 karakter, else daftar file + deklarasi pertama.
- Duel: tanpa seri, margin 1-5, 2 panggilan (dua urutan), skor = rata-rata; kriteria pertama yang berbeda memutuskan kecuali kriteria berikut berbeda jauh lebih besar.

## Batasan jujur

- Model proxy (Gemini) seleranya BERBEDA dari juri asli (GLM-5.3-flash). Sim mengukur 'apakah revisi mengalahkan versi lama / referensi DI MATA MODEL INI', bukan rank asli.
- 4 anchor house tidak diketahui (screenshot/dossier mereka tidak tersedia), jadi tidak ada kalibrasi win rate absolut.
- Dinamika playoff/Swiss (Thankful: 3 game Swiss tidak cukup masuk playoff) tidak bisa disimulasikan dari duel.
- 1-2 duel per pasangan = sampel kecil; ulangi panel bila hasilnya split/imbang sebelum mengambil keputusan submit.