[![CI KRS](https://github.com/DaffaHerdian/ci-krs-231011401634/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DaffaHerdian/ci-krs-231011401634/actions/workflows/ci.yml)
# Praktik Pertemuan 10–12 — API dan Halaman Web KRS

API sederhana untuk latihan integration, regression, smoke, dan API testing (pertemuan 10),
ditambah halaman web KRS untuk latihan otomasi UI dengan Playwright (pertemuan 11).
Server memakai modul bawaan Node.js (tanpa Express), jadi cukup Node.js 18 ke atas.

## Menjalankan

    npm install
    npm start                 # API di http://localhost:3000

Buka http://localhost:3000 di browser untuk melihat daftar endpoint dan data awal.
Halaman web KRS ada di http://localhost:3000/app.

Jika port 3000 sudah dipakai aplikasi lain:

    $env:PORT=3001; npm start      # Windows PowerShell
    set PORT=3001 && npm start     # Windows CMD
    PORT=3001 npm start            # macOS / Linux

lalu ubah variabel baseUrl di Postman menjadi http://localhost:3001.

## Endpoint

| Method | Path                  | Keterangan                                  |
|--------|-----------------------|---------------------------------------------|
| GET    | /                     | Daftar endpoint dan data awal               |
| GET    | /app                  | Halaman web KRS                             |
| GET    | /mahasiswa            | Daftar mahasiswa                            |
| GET    | /mata-kuliah          | Daftar mata kuliah beserta SKS              |
| GET    | /rekap                | Rekap peminat MK dari 50.000 mahasiswa      |
| GET    | /health               | Cek layanan hidup (smoke test)              |
| GET    | /krs/:nim             | Daftar mata kuliah dan total SKS            |
| POST   | /krs                  | Body {"nim","kodeMk"}; maksimal 24 SKS      |
| DELETE | /krs/:nim/:kodeMk     | Hapus mata kuliah dari KRS                  |
| POST   | /reset                | Kembalikan data ke kondisi awal (latihan)   |

Data awal: NIM 221011400001 (Andi, 0 SKS) dan 221011400002 (Siti, 21 SKS).

## Pengujian

    npm test                  # semua test Jest (integrasi + API)
    npm run test:integrasi    # bottom-up (service+repo) dan top-down (HTTP+stub)
    npm run test:api          # API test seluruh lapisan

Postman: impor postman/krs-api.postman_collection.json, jalankan server, lalu
Run collection. Atau lewat terminal (server harus berjalan di terminal lain):

    npm run smoke             # hanya folder "1. Smoke test"
    npm run regression        # seluruh koleksi

## Otomasi UI dengan Playwright (pertemuan 11)

Sekali saja setelah npm install, unduh browser Chromium untuk Playwright (sekitar 150 MB):

    npx playwright install chromium

Menjalankan skrip UAT (Playwright menyalakan server sendiri bila belum berjalan):

    npm run test:e2e          # 5 skenario UAT, tanpa jendela browser
    npm run test:e2e:headed   # sama, tetapi browser terlihat
    npm run test:e2e:ui       # mode UI: pilih test, lihat tiap langkah
    npm run laporan           # buka laporan HTML hasil terakhir
    npm run codegen           # rekam klik di browser menjadi kode test

File penting:

- e2e/krs-uat.spec.js  : skrip UAT-01 sampai UAT-05
- e2e/pages/KrsPage.js : Page Object halaman KRS (semua locator di satu tempat)
- playwright.config.js : baseURL, server otomatis, trace dan screenshot saat gagal

## Pertemuan 12 — performance, security, recovery, debugging

Tools tambahan: k6 (https://grafana.com/docs/k6/latest/set-up/install-k6/),
OWASP ZAP (https://www.zaproxy.org/download/) atau Docker.

Performance test (server berjalan di terminal lain):

    npm run perf:smoke        # 30 detik, cek skrip
    npm run perf:load         # beban normal: 50 mahasiswa + 10 staf BAAK, ±2 menit
    npm run perf:stress       # naik sampai 600 mahasiswa
    npm run perf:spike        # lonjakan mendadak 500 mahasiswa
    npm run profil:rekap      # ukur waktu fungsi rekapPeminat
    node --cpu-prof perf/profil-rekap.js   # profil CPU (.cpuprofile)

Endpoint /rekap SENGAJA dibuat lambat. Tugas praktik: temukan lewat k6,
cari penyebabnya, perbaiki, lalu buktikan dengan k6 ulang.

Security:

    npm run cek:keamanan      # pemeriksaan dasar, dipetakan ke OWASP Top 10:2025
    npm audit                 # kerentanan dependensi (A03)

Recovery:

    npm run uji:recovery          # mode memori: data hilang setelah server mati (GAGAL)
    npm run uji:recovery:simpan   # mode file: data tetap ada (LULUS)
    npm run start:simpan          # menjalankan server dengan data tersimpan di data/krs.json

Debugging:

    npm run latihan:debug     # 2 dari 5 test gagal; temukan bug di latihan-debug/hitungIpk.js
