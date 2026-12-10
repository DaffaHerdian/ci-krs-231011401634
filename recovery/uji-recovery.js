// Recovery test otomatis: tambah data -> matikan server paksa -> nyalakan lagi -> cek data
// Pemakaian: node recovery/uji-recovery.js            (mode memori)
//            node recovery/uji-recovery.js --simpan   (mode file)
const { spawn } = require('node:child_process');
const path = require('node:path');

const PORT = 3100;
const BASE = `http://localhost:${PORT}`;
const ANDI = '221011400001';
const pakaiFile = process.argv.includes('--simpan');
const argServer = [path.join(__dirname, '..', 'src', 'server.js')];
if (pakaiFile) argServer.push('--simpan', path.join(__dirname, '..', 'data', 'krs-recovery.json'));

const jeda = (ms) => new Promise((r) => setTimeout(r, ms));

function nyalakanServer() {
  return spawn(process.execPath, argServer, { env: { ...process.env, PORT }, stdio: 'ignore' });
}

async function tungguHidup() {
  const mulai = Date.now();
  for (;;) {
    try {
      const res = await fetch(`${BASE}/health`);
      if (res.ok) return Date.now() - mulai;
    } catch { /* belum hidup */ }
    if (Date.now() - mulai > 10000) throw new Error('Server tidak hidup dalam 10 detik');
    await jeda(50);
  }
}

(async () => {
  console.log(`Recovery test, mode penyimpanan: ${pakaiFile ? 'file' : 'memori'}`);
  let server = nyalakanServer();
  await tungguHidup();
  await fetch(`${BASE}/reset`, { method: 'POST' });

  const tambah = await fetch(`${BASE}/krs`, {
    method: 'POST',
    body: JSON.stringify({ nim: ANDI, kodeMk: 'TI701' }),
  });
  console.log(`1. Andi menambah TI701            -> status ${tambah.status}, total ${(await tambah.json()).totalSks} SKS`);

  server.kill('SIGKILL'); // mati mendadak, seperti listrik padam
  await jeda(300);
  console.log('2. Server dimatikan paksa (SIGKILL)');

  server = nyalakanServer();
  const waktuPulih = await tungguHidup();
  console.log(`3. Server dinyalakan ulang          -> siap melayani dalam ${waktuPulih} ms`);

  const cek = await (await fetch(`${BASE}/krs/${ANDI}`)).json();
  const lulus = cek.mataKuliah.includes('TI701');
  console.log(`4. KRS Andi setelah pulih          -> total ${cek.totalSks} SKS, mata kuliah: [${cek.mataKuliah.join(', ')}]`);
  console.log(lulus ? 'HASIL: LULUS - data tetap ada setelah server pulih'
                    : 'HASIL: GAGAL - data yang sudah disimpan hilang setelah server mati');
  server.kill();
  process.exitCode = lulus ? 0 : 1;
})();
