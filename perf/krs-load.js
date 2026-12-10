// Performance test API KRS dengan k6
// Pemakaian: k6 run perf/krs-load.js                  (load test, default)
//            k6 run -e TIPE=smoke  perf/krs-load.js
//            k6 run -e TIPE=stress perf/krs-load.js
//            k6 run -e TIPE=spike  perf/krs-load.js
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE_URL || 'http://localhost:3000';
const TIPE = __ENV.TIPE || 'load';

// Pola beban mahasiswa: berapa pengguna virtual (VU) dan berapa lama
const POLA = {
  smoke:  [{ duration: '30s', target: 2 }],
  load:   [{ duration: '30s', target: 50 }, { duration: '1m', target: 50 }, { duration: '15s', target: 0 }],
  stress: [{ duration: '30s', target: 100 }, { duration: '30s', target: 300 }, { duration: '30s', target: 600 }, { duration: '15s', target: 0 }],
  spike:  [{ duration: '10s', target: 10 }, { duration: '5s', target: 500 }, { duration: '20s', target: 500 }, { duration: '10s', target: 10 }],
};
const detik = (d) => d.endsWith('m') ? parseInt(d) * 60 : parseInt(d);
const totalDetik = POLA[TIPE].reduce((jml, s) => jml + detik(s.duration), 0);

export const options = {
  scenarios: {
    // Mahasiswa membuka halaman KRS, jumlahnya naik turun sesuai pola
    mahasiswa: { executor: 'ramping-vus', startVUs: 0, stages: POLA[TIPE], exec: 'mahasiswa' },
    // Staf BAAK membuka laporan rekap, 10 orang sepanjang test (smoke: 1 orang)
    baak: { executor: 'constant-vus', vus: TIPE === 'smoke' ? 1 : 10, duration: `${totalDetik}s`, exec: 'baak' },
  },
  // Kriteria lulus (SLA): bila dilanggar, k6 menandai test gagal
  thresholds: {
    'http_req_duration{endpoint:krs}': ['p(95)<500'],    // 95% halaman KRS di bawah 500 ms
    'http_req_duration{endpoint:rekap}': ['p(95)<1000'], // 95% laporan rekap di bawah 1 detik
    http_req_failed: ['rate<0.01'],                      // error di bawah 1%
  },
};

export function mahasiswa() {
  const res = http.get(`${BASE}/krs/221011400002`, { tags: { endpoint: 'krs' } });
  check(res, {
    'KRS status 200': (r) => r.status === 200,
    'KRS total SKS 21': (r) => r.json('totalSks') === 21,
  });
  sleep(1); // jeda berpikir pengguna
}

export function baak() {
  const res = http.get(`${BASE}/rekap`, { tags: { endpoint: 'rekap' } });
  check(res, { 'rekap status 200': (r) => r.status === 200 });
  sleep(1);
}
