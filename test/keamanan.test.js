
const { createApp } = require('../src/app');
const { createRepo } = require('../src/repo');
const { createKrsService } = require('../src/krsService');

describe('Regresi keamanan API KRS', () => {
  let server;
  let base;

  beforeAll((done) => {
    const service = createKrsService(createRepo());
    server = createApp(service).listen(0, () => {
      base = `http://localhost:${server.address().port}`;
      done();
    });
  });

  afterAll((done) => {
    server.closeAllConnections();
    server.close(done);
  });

  test('Header keamanan tersedia pada halaman aplikasi', async () => {
    const res = await fetch(`${base}/app`);

    expect(res.status).toBe(200);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    expect(res.headers.get('content-security-policy')).toBeTruthy();
    expect(res.headers.get('x-powered-by')).toBeNull();
  });

  test('JSON rusak ditolak dengan status 400', async () => {
    const res = await fetch(`${base}/krs`, {
      method: 'POST',
      body: '{"nim": ',
    });

    const teks = await res.text();

    expect(res.status).toBe(400);
    expect(teks).not.toMatch(/at .*\.js/);
  });

  test('Body melebihi 100 KB ditolak dengan status 413', async () => {
    const body = JSON.stringify({
      nim: 'X'.repeat(110 * 1024),
      kodeMk: 'TI701',
    });

    const res = await fetch(`${base}/krs`, {
      method: 'POST',
      body,
    });

    expect(res.status).toBe(413);
  });

  test('Endpoint reset tidak tersedia tanpa fungsi reset', async () => {
    const res = await fetch(`${base}/reset`, {
      method: 'POST',
    });

    expect(res.status).toBe(404);
  });

  test('Input skrip tidak dipantulkan ke respons', async () => {
    const payload = '<script>alert(1)</script>';

    const res = await fetch(`${base}/krs`, {
      method: 'POST',
      body: JSON.stringify({
        nim: '221011400001',
        kodeMk: payload,
      }),
    });

    const teks = await res.text();

    expect(teks).not.toContain(payload);
  });
});
