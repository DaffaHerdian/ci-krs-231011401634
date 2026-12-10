// LATIHAN DEBUGGING: fungsi ini mengandung bug. Jangan langsung ditebak;
// ikuti langkah debugging di modul ajar (reproduksi, isolasi, hipotesis, perbaiki, test regresi).
const BOBOT = { A: 4, B: 3, C: 2, D: 1, E: 0 };

// nilai: [{ kode, sks, huruf }]  ->  IPK dibulatkan 2 angka di belakang koma
function hitungIpk(nilai) {
  if (nilai.length === 0) return 0;
  let totalMutu = 0;
  let totalSks = 0;
  for (const n of nilai) {
    totalMutu += BOBOT[n.huruf] * n.sks;
    totalSks += n.sks;
  }
  const ipk = totalMutu / totalSks;
  return Math.round(ipk * 100) / 100;
}
module.exports = { hitungIpk };
