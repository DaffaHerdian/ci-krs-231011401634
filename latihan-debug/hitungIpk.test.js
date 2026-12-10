const { hitungIpk } = require('./hitungIpk');

test('belum ada nilai menghasilkan IPK 0', () => {
  expect(hitungIpk([])).toBe(0);
});

test('satu mata kuliah 1 SKS bernilai A menghasilkan IPK 4', () => {
  expect(hitungIpk([{ kode: 'X1', sks: 1, huruf: 'A' }])).toBe(4);
});

test('dua mata kuliah 1 SKS bernilai A dan C menghasilkan IPK 3', () => {
  expect(hitungIpk([{ kode: 'X1', sks: 1, huruf: 'A' }, { kode: 'X2', sks: 1, huruf: 'C' }])).toBe(3);
});

test('IPK memperhitungkan bobot SKS', () => {
  // (4 x 3 + 2 x 2) / 5 = 3,2
  const nilai = [
    { kode: 'TI702', sks: 3, huruf: 'A' },
    { kode: 'TI701', sks: 2, huruf: 'C' },
  ];
  expect(hitungIpk(nilai)).toBe(3.2);
});

test('IPK satu semester mahasiswa', () => {
  // (3x4 + 3x3 + 3x3 + 2x4 + 6x2) / 17 = 50 / 17 = 2,94
  const nilai = [
    { kode: 'TI703', sks: 3, huruf: 'A' },
    { kode: 'TI704', sks: 3, huruf: 'B' },
    { kode: 'TI705', sks: 3, huruf: 'B' },
    { kode: 'TI701', sks: 2, huruf: 'A' },
    { kode: 'TI708', sks: 6, huruf: 'C' },
  ];
  expect(hitungIpk(nilai)).toBe(2.94);
});
