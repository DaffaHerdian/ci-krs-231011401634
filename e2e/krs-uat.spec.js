// Skrip otomasi UI untuk skenario UAT halaman KRS
const { test, expect } = require('@playwright/test');
const { KrsPage } = require('./pages/KrsPage');

const ANDI = '221011400001';
const SITI = '221011400002';
let krs;

test.beforeEach(async ({ page, request }) => {
  await request.post('/reset'); // setiap skenario mulai dari data awal yang sama
  krs = new KrsPage(page);
  await krs.buka();
});

test('UAT-01 mahasiswa melihat KRS dan total SKS', async () => {
  await krs.pilihMahasiswa(SITI);
  await expect(krs.totalSks).toHaveText('21');
  await expect(krs.barisKrs).toHaveCount(6);
});

test('UAT-02 menambah mata kuliah sampai tepat 24 SKS', async () => {
  await krs.pilihMahasiswa(SITI);
  await krs.tambahMataKuliah('TI702');
  await expect(krs.pesan).toHaveText('Mata kuliah berhasil ditambahkan');
  await expect(krs.totalSks).toHaveText('24');
  await expect(krs.barisKrs.filter({ hasText: 'Metodologi Riset' })).toHaveCount(1);
});

test('UAT-03 sistem menolak penambahan yang melebihi 24 SKS', async () => {
  await krs.pilihMahasiswa(SITI);
  await krs.tambahMataKuliah('TI702');
  await expect(krs.totalSks).toHaveText('24');
  await krs.tambahMataKuliah('TI701');
  await expect(krs.pesan).toHaveText('Total SKS melebihi 24');
  await expect(krs.totalSks).toHaveText('24');
});

test('UAT-04 mahasiswa menghapus mata kuliah', async () => {
  await krs.pilihMahasiswa(SITI);
  await krs.hapusMataKuliah('TI708');
  await expect(krs.pesan).toHaveText('Mata kuliah TI708 dihapus');
  await expect(krs.totalSks).toHaveText('15');
});

test('UAT-05 mata kuliah yang sama tidak bisa diambil dua kali', async () => {
  await krs.pilihMahasiswa(ANDI);
  await krs.tambahMataKuliah('TI701');
  await expect(krs.totalSks).toHaveText('2');
  await krs.tambahMataKuliah('TI701');
  await expect(krs.pesan).toHaveText('Mata kuliah sudah diambil');
  await expect(krs.totalSks).toHaveText('2');
});
