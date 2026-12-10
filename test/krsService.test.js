// Bottom-up: service diuji bersama repo asli (test berperan sebagai driver)
const { createRepo } = require('../src/repo');
const { createKrsService } = require('../src/krsService');

describe('krsService + repo', () => {
  let service;
  beforeEach(() => { service = createKrsService(createRepo()); });

  test('menambah mata kuliah sampai tepat 24 SKS diterima', () => {
    expect(service.tambahMk('221011400002', 'TI702').totalSks).toBe(24);
  });

  test('melebihi 24 SKS ditolak dengan status 422', () => {
    service.tambahMk('221011400002', 'TI702');
    expect(() => service.tambahMk('221011400002', 'TI701'))
      .toThrow('Total SKS melebihi 24');
  });

  test('mata kuliah yang sama tidak boleh diambil dua kali', () => {
    service.tambahMk('221011400001', 'TI701');
    expect(() => service.tambahMk('221011400001', 'TI701'))
      .toThrow('Mata kuliah sudah diambil');
  });

  test('kode mata kuliah tidak dikenal ditolak', () => {
    expect(() => service.tambahMk('221011400001', 'XX999'))
      .toThrow('Mata kuliah tidak ditemukan');
  });

  test('menghapus mata kuliah mengurangi total SKS', () => {
    service.hapusMk('221011400002', 'TI708');
    expect(service.daftarKrs('221011400002').totalSks).toBe(15);
  });
});
