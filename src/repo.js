const fs = require('node:fs');
const path = require('node:path');

// KRS awal: Andi belum mengambil mata kuliah, Siti sudah 21 SKS
const krsAwal = () => ({
  '221011400001': [],
  '221011400002': ['TI703', 'TI704', 'TI705', 'TI706', 'TI707', 'TI708'],
});

// fileData (opsional): bila diisi, KRS disimpan ke file JSON sehingga
// tetap ada setelah server mati mendadak (dipakai pada recovery testing).
// mulaiBaru: true berarti isi file ditimpa dengan data awal (dipakai /reset).
function createRepo({ fileData, mulaiBaru = false } = {}) {
  const mahasiswa = new Map([
    ['221011400001', { nim: '221011400001', nama: 'Andi Pratama' }],
    ['221011400002', { nim: '221011400002', nama: 'Siti Rahma' }],
  ]);
  const mataKuliah = new Map([
    ['TI701', { kode: 'TI701', nama: 'Testing & QA Perangkat Lunak', sks: 2 }],
    ['TI702', { kode: 'TI702', nama: 'Metodologi Riset', sks: 3 }],
    ['TI703', { kode: 'TI703', nama: 'Cloud Computing', sks: 3 }],
    ['TI704', { kode: 'TI704', nama: 'Keamanan Jaringan', sks: 3 }],
    ['TI705', { kode: 'TI705', nama: 'Data Mining', sks: 3 }],
    ['TI706', { kode: 'TI706', nama: 'Kerja Praktek', sks: 3 }],
    ['TI707', { kode: 'TI707', nama: 'Etika Profesi', sks: 3 }],
    ['TI708', { kode: 'TI708', nama: 'Skripsi', sks: 6 }],
  ]);

  let isi = krsAwal();
  if (fileData && !mulaiBaru && fs.existsSync(fileData)) {
    isi = JSON.parse(fs.readFileSync(fileData, 'utf8'));
  }
  const krs = new Map(Object.entries(isi));

  function tulisFile() {
    if (!fileData) return;
    fs.mkdirSync(path.dirname(fileData), { recursive: true });
    // tulis ke file sementara lalu rename: file lama tidak rusak bila server mati di tengah penulisan
    const sementara = fileData + '.tmp';
    fs.writeFileSync(sementara, JSON.stringify(Object.fromEntries(krs), null, 2));
    fs.renameSync(sementara, fileData);
  }
  if (fileData && (mulaiBaru || !fs.existsSync(fileData))) tulisFile();

  return {
    semuaMahasiswa: () => [...mahasiswa.values()],
    semuaMataKuliah: () => [...mataKuliah.values()],
    cariMahasiswa: (nim) => mahasiswa.get(nim),
    cariMataKuliah: (kode) => mataKuliah.get(kode),
    ambilKrs: (nim) => krs.get(nim) || [],
    simpanKrs: (nim, daftar) => { krs.set(nim, daftar); tulisFile(); },
  };
}
module.exports = { createRepo };
