// Page Object: semua locator halaman KRS dikumpulkan di satu tempat.
// Bila tampilan berubah, cukup file ini yang diperbaiki, bukan setiap test.
class KrsPage {
  constructor(page) {
    this.page = page;
    this.pilihanMahasiswa = page.getByLabel('Mahasiswa', { exact: true });
    this.pilihanMataKuliah = page.getByLabel('Mata kuliah', { exact: true });
    this.tombolTambah = page.getByRole('button', { name: 'Tambah ke KRS' });
    this.totalSks = page.getByTestId('total-sks');
    this.pesan = page.getByRole('alert');
    this.barisKrs = page.locator('#isi-krs tr');
  }

  async buka() {
    await this.page.goto('/app');
  }

  async pilihMahasiswa(nim) {
    await this.pilihanMahasiswa.selectOption(nim);
  }

  async tambahMataKuliah(kode) {
    await this.pilihanMataKuliah.selectOption(kode);
    await this.tombolTambah.click();
  }

  async hapusMataKuliah(kode) {
    await this.page.getByRole('button', { name: `Hapus ${kode}` }).click();
  }
}
module.exports = { KrsPage };
