const { createApp } = require('./app');
const { createRepo } = require('./repo');
const { createKrsService } = require('./krsService');
const { buatDataSimulasi, rekapPeminat } = require('./rekap');

// node src/server.js                       -> data di memori (hilang bila server mati)
// node src/server.js --simpan data/krs.json -> data disimpan ke file
const i = process.argv.indexOf('--simpan');
const fileData = i > -1 ? process.argv[i + 1] : undefined;

let service = createKrsService(createRepo({ fileData }));
const dataSimulasi = buatDataSimulasi(); // 50.000 mahasiswa untuk laporan rekap BAAK
const app = createApp(
  { // service yang dipakai selalu yang terbaru, agar /reset berlaku
    daftarKrs: (...a) => service.daftarKrs(...a),
    tambahMk: (...a) => service.tambahMk(...a),
    hapusMk: (...a) => service.hapusMk(...a),
    daftarMahasiswa: (...a) => service.daftarMahasiswa(...a),
    daftarMataKuliah: (...a) => service.daftarMataKuliah(...a),
    rekapPeminat: () => rekapPeminat(dataSimulasi, service.daftarMataKuliah()),
  },
  () => { service = createKrsService(createRepo({ fileData, mulaiBaru: true })); },
);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API KRS berjalan di http://localhost:${PORT}  |  Halaman KRS: http://localhost:${PORT}/app`);
  console.log(fileData ? `Mode penyimpanan: file ${fileData}` : 'Mode penyimpanan: memori (data hilang bila server mati)');
});
