# SIM-JUDGE REPORT — token-radar-01

- Model proxy: gemini-3.5-flash (gemini; BUKAN juri asli z-ai/glm-5.3-flash — sinyal RELATIF, bukan prediksi rank)
- NEW: /home/hatch/workspace/makefun/token-radar
- OLD: /tmp/tr-v2-old
- Panggilan gemini: 2 (max 8/run) | token total: 14267
- Panel win rate NEW: 1.00 (1.0/1 duel)

## Verdict: WORTH SUBMIT

new beats old and wins a majority of the panel; submit, then keep the reasons below for the next round

## Duel

### NEW vs OLD

- call order NEW-first: winner NEW margin +1, deciding criterion #3; reason: While visually nearly indistinguishable, Entry A slightly edges out Entry B with a more substantial application script containing fuller protocol farm plan data.
  - k1: tie — Both entries display identical radar views covering the full 226-row dataset and 40/40 watchlist snapshot.
  - k2: tie — Both implement identical value modeling logic, sliders, and separation of pre-token versus launched protocols.
  - k3: A — Entry A carries a more complete code implementation (26.8KB vs 22.6KB app.js) providing more thorough farm plan data structures.
  - k4: tie — Both dashboards offer the exact same layout, sorting, filtering, and side panel detail views.
  - k5: tie — Both present identical custom dark terminal visual styling and typography.
- call order OLD-first: winner NEW margin +2, deciding criterion #3; reason: Entry B wins on Criterion 3 (Farm plans) because its expanded codebase delivers more detailed, concrete protocol farm steps and duration/cost breakdowns.
  - k1: tie — Both entries correctly display the full watchlist and pre-token rankings matching the snapshot data.
  - k2: tie — Both implement the exact dynamic radar implied value formula based on TVL, 7d growth, and age.
  - k3: B — Entry B includes a significantly larger codebase dedicated to detailed, protocol-specific farm plan steps and estimates.
  - k4: tie — Both offer comprehensive filtering, sorting, watchlist toggles, and detail drawer overlays.
  - k5: tie — Both feature an identical high-quality custom dark radar terminal UI layout.
- **hasil duel: NEW (avg margin +1.5)**

## Framing yang direplikasi (RULES.txt kit, dossier-view/v1)

- Contact sheet: cover di atas muat 768x480, sisanya sebaris di bawah di sel kecil (140px), tidak pernah diperbesar; satu JPEG per entry.
- Outline: outline.txt bila ada, else teks dossier.json dipotong ~3.500 karakter, else daftar file + deklarasi pertama.
- Duel: tanpa seri, margin 1-5, 2 panggilan (dua urutan), skor = rata-rata; kriteria pertama yang berbeda memutuskan kecuali kriteria berikut berbeda jauh lebih besar.

## Batasan jujur

- Model proxy (gemini) seleranya BERBEDA dari juri asli (GLM-5.3-flash). Sim mengukur 'apakah revisi mengalahkan versi lama / referensi DI MATA MODEL INI', bukan rank asli.
- 4 anchor house tidak diketahui (screenshot/dossier mereka tidak tersedia), jadi tidak ada kalibrasi win rate absolut.
- Dinamika playoff/Swiss (Thankful: 3 game Swiss tidak cukup masuk playoff) tidak bisa disimulasikan dari duel.
- 1-2 duel per pasangan = sampel kecil; ulangi panel bila hasilnya split/imbang sebelum mengambil keputusan submit.