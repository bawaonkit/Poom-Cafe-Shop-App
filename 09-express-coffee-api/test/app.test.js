import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());

const post = (path, body) =>
  fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

test('GET /health returns 200 and a request id', async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  assert.ok(response.headers.get('x-request-id'));
});

test('GET /api/menu paginates and rejects bad queries', async () => {
  const ok = await fetch(`${baseUrl}/api/menu?limit=1&offset=1`);
  const body = await ok.json();
  assert.equal(ok.status, 200);
  assert.equal(body.data.length, 1);
  assert.equal(body.data[0].name, 'Latte');

  for (const query of ['limit=0', 'limit=1.5', 'limit=abc', 'offset=-1']) {
    const bad = await fetch(`${baseUrl}/api/menu?${query}`);
    assert.equal(bad.status, 422, query);
  }
});

test('GET /api/menu/:id separates 422 from 404', async () => {
  assert.equal((await fetch(`${baseUrl}/api/menu/1`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/api/menu/abc`)).status, 422);
  assert.equal((await fetch(`${baseUrl}/api/menu/0`)).status, 422);
  assert.equal((await fetch(`${baseUrl}/api/menu/999`)).status, 404);
});

test('POST /api/menu creates, rejects duplicates and invalid fields', async () => {
  const drink = { name: 'Cocoa', nameTh: 'โกโก้', category: 'non-coffee', price: 50, description: 'โกโก้เข้มข้น' };
  const created = await post('/api/menu', drink);
  assert.equal(created.status, 201);
  const { data } = await created.json();
  assert.equal(created.headers.get('location'), `/api/menu/${data.id}`);

  assert.equal((await post('/api/menu', { ...drink, name: 'COCOA' })).status, 409);

  const invalid = await post('/api/menu', { name: 'x', isAdmin: true });
  assert.equal(invalid.status, 422);
  const problem = await invalid.json();
  assert.ok(problem.errors.isAdmin);
  assert.ok(problem.errors.price);
  assert.equal(problem.requestId, invalid.headers.get('x-request-id'));
});

test('malformed JSON returns 400 problem JSON', async () => {
  const response = await post('/api/menu', '{');
  assert.equal(response.status, 400);
  assert.match(response.headers.get('content-type'), /application\/problem\+json/);
});

test('orders CRUD returns 201, 200, 204 then 404', async () => {
  const created = await post('/api/orders', { customerName: 'Poom', menuId: 2, quantity: 2, temperature: 'iced' });
  assert.equal(created.status, 201);
  const { data: order } = await created.json();

  const patched = await fetch(`${baseUrl}/api/orders/${order.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity: 3 }),
  });
  assert.equal(patched.status, 200);
  assert.equal((await patched.json()).data.quantity, 3);

  assert.equal((await fetch(`${baseUrl}/api/orders/${order.id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await fetch(`${baseUrl}/api/orders/${order.id}`, { method: 'DELETE' })).status, 404);

  const bad = await post('/api/orders', { customerName: 'P', menuId: 999, quantity: 0, temperature: 'warm' });
  assert.equal(bad.status, 422);
});
