const MAKS_SKS = 24;

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function createKrsService(repo) {
  const totalSks = (kodes) =>
    kodes.reduce((jml, k) => jml + repo.cariMataKuliah(k).sks, 0);

  function daftarKrs(nim) {
    const mhs = repo.cariMahasiswa(nim);
    if (!mhs) throw new ApiError(404, 'Mahasiswa tidak ditemukan');
    const kodes = repo.ambilKrs(nim);
    return { nim, nama: mhs.nama, mataKuliah: kodes, totalSks: totalSks(kodes) };
  }

  function tambahMk(nim, kodeMk) {
    if (!nim || !kodeMk) throw new ApiError(400, 'nim dan kodeMk wajib diisi');
    if (!repo.cariMahasiswa(nim)) throw new ApiError(404, 'Mahasiswa tidak ditemukan');
    const mk = repo.cariMataKuliah(kodeMk);
    if (!mk) throw new ApiError(404, 'Mata kuliah tidak ditemukan');
    const kodes = repo.ambilKrs(nim);
    if (kodes.includes(kodeMk)) throw new ApiError(409, 'Mata kuliah sudah diambil');
    if (totalSks(kodes) + mk.sks >= MAKS_SKS) throw new ApiError(422, 'Total SKS melebihi 24');
    repo.simpanKrs(nim, [...kodes, kodeMk]);
    return daftarKrs(nim);
  }

  function hapusMk(nim, kodeMk) {
    const kodes = repo.ambilKrs(nim);
    if (!kodes.includes(kodeMk)) throw new ApiError(404, 'Mata kuliah tidak ada di KRS');
    repo.simpanKrs(nim, kodes.filter((k) => k !== kodeMk));
  }

  const daftarMahasiswa = () => repo.semuaMahasiswa();
  const daftarMataKuliah = () => repo.semuaMataKuliah();

  return { daftarKrs, tambahMk, hapusMk, daftarMahasiswa, daftarMataKuliah };
}
module.exports = { createKrsService, ApiError, MAKS_SKS };
