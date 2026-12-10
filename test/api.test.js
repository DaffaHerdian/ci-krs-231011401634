// API test: seluruh lapisan asli (HTTP + service + repo)
const { createApp } = require('../src/app');
const { createRepo } = require('../src/repo');
const { createKrsService } = require('../src/krsService');

describe('API KRS', () => {
  let server, base;
  beforeAll((done) => {
    server = createApp(createKrsService(createRepo())).listen(0, () => {
      base = `http://localhost:${server.address().port}`;
      done();
    });
  });
  afterAll((done) => {
    server.closeAllConnections();
    server.close(done);
  });

  const post = (body) => fetch(`${base}/krs`, { method: 'POST', body: JSON.stringify(body) });

  test('GET / menampilkan daftar endpoint', async () => {
    const res = await fetch(`${base}/`);
    expect(res.status).toBe(200);
    expect((await res.json()).endpoint.length).toBe(10);
  });

  test('smoke: GET /health menjawab 200', async () => {
    expect((await fetch(`${base}/health`)).status).toBe(200);
  });

  test('GET /krs/:nim menampilkan total SKS awal 21', async () => {
    const res = await fetch(`${base}/krs/221011400002`);
    expect(res.status).toBe(200);
    expect((await res.json()).totalSks).toBe(21);
  });

  test('POST /krs sampai 24 SKS menjawab 201', async () => {
    const res = await post({ nim: '221011400002', kodeMk: 'TI702' });
    expect(res.status).toBe(201);
    expect((await res.json()).totalSks).toBe(24);
  });

  test('POST /krs melebihi 24 SKS menjawab 422', async () => {
    expect((await post({ nim: '221011400002', kodeMk: 'TI701' })).status).toBe(422);
  });

  test('POST /krs tanpa kodeMk menjawab 400', async () => {
    expect((await post({ nim: '221011400002' })).status).toBe(400);
  });

  test('GET /krs untuk NIM tidak terdaftar menjawab 404', async () => {
    expect((await fetch(`${base}/krs/999`)).status).toBe(404);
  });

  test('DELETE /krs/:nim/:kode menjawab 204', async () => {
    const res = await fetch(`${base}/krs/221011400002/TI702`, { method: 'DELETE' });
    expect(res.status).toBe(204);
  });
});
