// Top-down: lapisan HTTP asli, service diganti stub
const { createApp } = require('../src/app');
const { ApiError } = require('../src/krsService');

describe('app (service di-stub)', () => {
  let server, base;
  const service = { daftarKrs: jest.fn(), tambahMk: jest.fn(), hapusMk: jest.fn() };

  beforeAll((done) => {
    server = createApp(service).listen(0, () => {
      base = `http://localhost:${server.address().port}`;
      done();
    });
  });
  afterAll((done) => {
    server.closeAllConnections();
    server.close(done);
  });

  test('error 404 dari service diteruskan sebagai HTTP 404', async () => {
    service.daftarKrs.mockImplementation(() => { throw new ApiError(404, 'Mahasiswa tidak ditemukan'); });
    const res = await fetch(`${base}/krs/999`);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Mahasiswa tidak ditemukan' });
  });

  test('POST /krs meneruskan nim dan kodeMk ke service', async () => {
    service.tambahMk.mockReturnValue({ totalSks: 2 });
    const res = await fetch(`${base}/krs`, {
      method: 'POST',
      body: JSON.stringify({ nim: '221011400001', kodeMk: 'TI701' }),
    });
    expect(res.status).toBe(201);
    expect(service.tambahMk).toHaveBeenCalledWith('221011400001', 'TI701');
  });

  test('body bukan JSON ditolak 400 tanpa memanggil service', async () => {
    service.tambahMk.mockClear();
    const res = await fetch(`${base}/krs`, { method: 'POST', body: 'bukan json' });
    expect(res.status).toBe(400);
    expect(service.tambahMk).not.toHaveBeenCalled();
  });
});
