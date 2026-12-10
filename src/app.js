const HEADER_KEAMANAN = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
};

const BATAS_BODY = 100 * 1024; // 100 KB

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// Ditampilkan saat membuka http://localhost:3000 di browser
const DAFTAR_ENDPOINT = {
  aplikasi: 'API KRS - Praktik Pertemuan 10-12 Testing & QA Perangkat Lunak',
  halamanKrs: 'Buka /app untuk tampilan web KRS (dipakai pada otomasi UI pertemuan 11)',
  aturan: 'Total SKS per mahasiswa maksimal 24',
  dataAwal: [
    { nim: '221011400001', nama: 'Andi Pratama', totalSks: 0 },
    { nim: '221011400002', nama: 'Siti Rahma', totalSks: 21 },
  ],
  endpoint: [
    { method: 'GET', path: '/', keterangan: 'Daftar endpoint (halaman ini)' },
    { method: 'GET', path: '/app', keterangan: 'Halaman web KRS untuk pengguna' },
    { method: 'GET', path: '/mahasiswa', keterangan: 'Daftar mahasiswa' },
    { method: 'GET', path: '/mata-kuliah', keterangan: 'Daftar mata kuliah beserta SKS' },
    { method: 'GET', path: '/rekap', keterangan: 'Rekap peminat mata kuliah dari 50.000 mahasiswa (laporan BAAK)' },
    { method: 'GET', path: '/health', keterangan: 'Cek layanan hidup (smoke test)', contoh: '/health' },
    { method: 'GET', path: '/krs/:nim', keterangan: 'Daftar mata kuliah dan total SKS', contoh: '/krs/221011400002' },
    { method: 'POST', path: '/krs', keterangan: 'Tambah mata kuliah', body: { nim: '221011400002', kodeMk: 'TI702' } },
    { method: 'DELETE', path: '/krs/:nim/:kodeMk', keterangan: 'Hapus mata kuliah dari KRS', contoh: '/krs/221011400002/TI702' },
    { method: 'POST', path: '/reset', keterangan: 'Kembalikan data ke kondisi awal (khusus latihan)' },
  ],
  mataKuliah: 'TI701 (2 SKS), TI702-TI707 (3 SKS), TI708 Skripsi (6 SKS)',
  catatan: 'Browser hanya bisa mengirim GET. Gunakan Postman untuk POST dan DELETE.',
};

// Lapisan HTTP: menerjemahkan request ke pemanggilan service
function createApp(service, resetData) {
  return http.createServer(async (req, res) => {
    const kirim = (status, data) => {
    res.writeHead(status, {
  'Content-Type': 'application/json; charset=utf-8',
  ...HEADER_KEAMANAN,
});
      res.end(data === undefined ? '' : JSON.stringify(data));
    };
    try {
      const { pathname } = new URL(req.url, 'http://localhost');
      let m;
      if (req.method === 'GET' && pathname === '/') {
        return kirim(200, DAFTAR_ENDPOINT);
      }
      if (req.method === 'GET' && pathname === '/app') {
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          ...HEADER_KEAMANAN,
        });
          return res.end(fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html')));
        }
      if (req.method === 'GET' && pathname === '/mahasiswa') {
        return kirim(200, service.daftarMahasiswa());
      }
      if (req.method === 'GET' && pathname === '/mata-kuliah') {
        return kirim(200, service.daftarMataKuliah());
      }
      if (req.method === 'GET' && pathname === '/rekap') {
        return kirim(200, service.rekapPeminat());
      }
      if (req.method === 'GET' && pathname === '/health') {
        return kirim(200, { status: 'ok' });
      }
      if (req.method === 'POST' && pathname === '/reset' && resetData) {
        resetData();
        return kirim(200, { status: 'reset' });
      }
      if (req.method === 'GET' && (m = pathname.match(/^\/krs\/(\w+)$/))) {
        return kirim(200, service.daftarKrs(m[1]));
      }
      if (req.method === 'POST' && pathname === '/krs') {
        const body = await bacaJson(req);
        return kirim(201, service.tambahMk(body.nim, body.kodeMk));
      }
      if (req.method === 'DELETE' && (m = pathname.match(/^\/krs\/(\w+)\/(\w+)$/))) {
        service.hapusMk(m[1], m[2]);
        return kirim(204);
      }
      return kirim(404, { error: 'Endpoint tidak ditemukan' });
    } catch (err) {
      return kirim(err.status || 500, { error: err.status ? err.message : 'Kesalahan server' });
    }
  });
}

function bacaJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    let terlaluBesar = false;

    req.on('data', (c) => {
      if (terlaluBesar) return;

      data += c;

      if (Buffer.byteLength(data, 'utf8') > BATAS_BODY) {
        terlaluBesar = true;

        const e = new Error('Body terlalu besar');
        e.status = 413;
        reject(e);
      }
    });

    req.on('end', () => {
      if (terlaluBesar) return;

      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        const e = new Error('Body harus JSON');
        e.status = 400;
        reject(e);
      }
    });

    req.on('error', reject);
  });
}
module.exports = { createApp };
