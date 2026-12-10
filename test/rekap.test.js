// Test kebenaran rekap: wajib lulus sebelum DAN sesudah perbaikan performa
const { rekapPeminat } = require('../src/rekap');

const daftarMk = [
  { kode: 'TI701', nama: 'Testing & QA Perangkat Lunak' },
  { kode: 'TI702', nama: 'Metodologi Riset' },
  { kode: 'TI708', nama: 'Skripsi' },
];

test('menghitung peminat setiap mata kuliah', () => {
  const data = [
    { nim: '1', mataKuliah: ['TI701', 'TI702'] },
    { nim: '2', mataKuliah: ['TI701'] },
    { nim: '3', mataKuliah: [] },
  ];
  expect(rekapPeminat(data, daftarMk)).toEqual([
    { kode: 'TI701', nama: 'Testing & QA Perangkat Lunak', peminat: 2 },
    { kode: 'TI702', nama: 'Metodologi Riset', peminat: 1 },
    { kode: 'TI708', nama: 'Skripsi', peminat: 0 },
  ]);
});

test('data kosong menghasilkan peminat 0', () => {
  expect(rekapPeminat([], daftarMk).map((r) => r.peminat)).toEqual([0, 0, 0]);
});
