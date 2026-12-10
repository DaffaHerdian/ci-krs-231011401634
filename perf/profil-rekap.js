// Mengukur dan memprofil fungsi rekapPeminat tanpa server.
// node perf/profil-rekap.js                -> waktu eksekusi
// node --cpu-prof perf/profil-rekap.js     -> file .cpuprofile untuk dibuka di Chrome DevTools / VS Code
const { buatDataSimulasi, rekapPeminat } = require('../src/rekap');
const { createRepo } = require('../src/repo');

const data = buatDataSimulasi();
const daftarMk = createRepo().semuaMataKuliah();

for (let i = 1; i <= 3; i++) {
  console.time(`rekapPeminat percobaan ${i}`);
  rekapPeminat(data, daftarMk);
  console.timeEnd(`rekapPeminat percobaan ${i}`);
}
