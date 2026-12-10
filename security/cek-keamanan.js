// Pemeriksaan keamanan dasar API dan halaman KRS, dipetakan ke OWASP Top 10:2025.
// Ini BUKAN pengganti OWASP ZAP; gunanya melatih cara berpikir penguji keamanan.
// Pemakaian (server harus berjalan): node security/cek-keamanan.js [http://localhost:3000]
const BASE = process.argv[2] || 'http://localhost:3000';
const hasil = [];
const catat = (owasp, pemeriksaan, aman, detail) => hasil.push({ owasp, pemeriksaan, aman, detail });

(async () => {
  // A01 Broken Access Control: data orang lain bisa dibaca tanpa login?
  const lain = await fetch(`${BASE}/krs/221011400002`);
  catat('A01', 'KRS mahasiswa lain bisa dibaca tanpa login', lain.status === 401 || lain.status === 403,
    `GET /krs/221011400002 tanpa token -> ${lain.status}`);

  // A01: data orang lain bisa diubah tanpa login?
  const ubah = await fetch(`${BASE}/krs/221011400002/TI708`, { method: 'DELETE' });
  catat('A01', 'KRS mahasiswa lain bisa dihapus tanpa login', ubah.status === 401 || ubah.status === 403,
    `DELETE /krs/221011400002/TI708 tanpa token -> ${ubah.status}`);
  await fetch(`${BASE}/reset`, { method: 'POST' });

  // A02 Security Misconfiguration: endpoint khusus latihan terbuka?
  const reset = await fetch(`${BASE}/reset`, { method: 'POST' });
  catat('A02', 'Endpoint /reset bisa dipanggil siapa saja', reset.status === 404 || reset.status === 403,
    `POST /reset -> ${reset.status}`);

  // A02: header keamanan pada halaman web
  const halaman = await fetch(`${BASE}/app`);
  const h = halaman.headers;
  catat('A02', 'Header X-Content-Type-Options: nosniff', h.get('x-content-type-options') === 'nosniff',
    `nilai: ${h.get('x-content-type-options') ?? '(tidak ada)'}`);
  catat('A02', 'Header Content-Security-Policy', !!h.get('content-security-policy'),
    `nilai: ${h.get('content-security-policy') ?? '(tidak ada)'}`);
  const antiFrame = h.get('x-frame-options') || (h.get('content-security-policy') || '').includes('frame-ancestors');
  catat('A02', 'Perlindungan clickjacking (X-Frame-Options / frame-ancestors)', !!antiFrame,
    `X-Frame-Options: ${h.get('x-frame-options') ?? '(tidak ada)'}`);
  catat('A02', 'Server tidak membocorkan teknologi (X-Powered-By)', !h.get('x-powered-by'),
    `X-Powered-By: ${h.get('x-powered-by') ?? '(tidak ada)'}`);

  // A05 Injection: input berbahaya dipantulkan mentah ke respons?
  const muatan = '<script>alert(1)</script>';
  const inj = await fetch(`${BASE}/krs`, { method: 'POST', body: JSON.stringify({ nim: '221011400001', kodeMk: muatan }) });
  const teksInj = await inj.text();
  catat('A05', 'Input berisi skrip tidak dipantulkan ke respons', !teksInj.includes(muatan),
    `status ${inj.status}, respons: ${teksInj.slice(0, 60)}`);

  // A10 Mishandling of Exceptional Conditions: input rusak ditangani dengan rapi?
  const rusak = await fetch(`${BASE}/krs`, { method: 'POST', body: '{"nim": ' });
  const teksRusak = await rusak.text();
  catat('A10', 'JSON rusak dijawab 400 tanpa membocorkan stack trace',
    rusak.status === 400 && !/at .*\.js/.test(teksRusak), `status ${rusak.status}, respons: ${teksRusak.slice(0, 60)}`);

  // A10: body raksasa (2 MB) ditolak?
  const besar = JSON.stringify({ nim: 'X'.repeat(2 * 1024 * 1024), kodeMk: 'TI701' });
  const resBesar = await fetch(`${BASE}/krs`, { method: 'POST', body: besar });
  catat('A10', 'Body raksasa (2 MB) ditolak (413)', resBesar.status === 413, `status ${resBesar.status}`);

  // Ringkasan
  console.log(`Pemeriksaan keamanan dasar: ${BASE}\n`);
  for (const r of hasil) {
    console.log(`${r.aman ? 'AMAN  ' : 'TEMUAN'}  ${r.owasp}  ${r.pemeriksaan}`);
    console.log(`               ${r.detail}`);
  }
  const temuan = hasil.filter((r) => !r.aman).length;
  console.log(`\n${temuan} temuan dari ${hasil.length} pemeriksaan. Lengkapi dengan OWASP ZAP dan npm audit (A03).`);
})();
