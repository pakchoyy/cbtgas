# Bukti Tahap 1

Semua ukuran diambil di server lokal (`wrangler dev`) dengan Chromium Playwright. Ini bukan ukuran dari tepi Cloudflare dan bukan perangkat nyata.

| Berkas | Isi |
|---|---|
| `lembar-320-light.jpg`, `lembar-360-…`, `lembar-390-light/dark.jpg`, `lembar-430-…` | Enam layar S01 sampai S06 berdampingan (urutan kiri ke kanan) |
| `lembar-768-light.jpg`, `lembar-1280-light/dark.jpg` | Enam layar dalam grid 3×2 (baris atas S01 S02 S03, bawah S04 S05 S06) |
| `bukti-ukur.json` | Hasil keyboard, reduced motion, LCP/CLS/TBT, INP (perkiraan), ringkasan audit |
| `skrip/` | `shots.js` (tangkapan layar), `audit.js` (overflow, ukuran teks, target sentuh, tumpang tindih, axe-core), `kbd.js` (keyboard, reduced motion, performa) |

Mengulang pengukuran: jalankan `cd tka-yuk && npx wrangler dev --local --port 8788`, pasang `playwright` dan `axe-core` di folder kerja, lalu `node skrip/audit.js <folder-kerja>`. Skrip menulis ke folder kerja itu, bukan ke repo.
