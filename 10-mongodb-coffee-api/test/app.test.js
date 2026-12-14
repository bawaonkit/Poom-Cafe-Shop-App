// unit test: ใช้ store ปลอมในหน่วยความจำ ไม่ต้องมี MongoDB
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';

process.env.NODE_ENV = 'test';
const oid = n => n.toString(16).padStart(24, '0');

function fakeStore() {
  const menu = [
    { id: oid(1), name: 'Americano', nameTh: 'อเมริกาโน่', category: 'coffee', price: 45, description: 'x' },
    { id: oid(2), name: 'Latte', nameTh: 'ลาเต้', category: 'coffee', price: 55, description: 'x' },
  ];
  const orders = [];
  let next = 100;
  return {
    menu, orders,
    async listMenu({ limit, offset }) { return { items: menu.slice(offset, offset + limit), total: menu.length }; },
    async findMenu(id) { return menu.find(m => m.id === id) ?? null; },
    async insertMenu(input) {
      if (menu.some(m => m.name.toLowerCase() === input.name.toLowerCase())) throw Object.assign(new Error('dup'), { code: 11000 });
      const item = { id: oid(next++), ...input }; menu.push(item); return item;
    },
    async updateMenuPrice(id, price) { const m = menu.find(x => x.id === id); return m ? Object.assign(m, { price }) : null; },
    async listOrders({ limit, offset }) { return { items: orders.slice(offset, offset + limit), total: orders.length }; },
    async insertOrder(input) { const o = { id: oid(next++), ...input }; orders.push(o); return o; },
    async updateOrder(id, changes) { const o = orders.find(x => x.id === id); return o ? Object.assign(o, changes) : null; },
    async removeOrder(id) { const i = orders.findIndex(x => x.id === id); if (i < 0) return false; orders.splice(i, 1); return true; },
  };
}

let server, base, store;
before(async () => {
  store = fakeStore();
  server = createApp({ store, staffPin: '2468' }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const send = (path, method, body, pin = '2468') => fetch(base + path, {
  method,
  headers: { 'Content-Type': 'application/json', ...(pin && { 'X-Staff-Pin': pin }) },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});
const del = (path, pin = '2468') => fetch(base + path, { method: 'DELETE', headers: pin ? { 'X-Staff-Pin': pin } : {} });

test('health + menu pagination + query validation', async () => {
  const health = await fetch(`${base}/health`);
  assert.equal(health.status, 200);
  assert.ok(health.headers.get('x-request-id'));
  const page = await (await fetch(`${base}/api/menu?limit=1&offset=1`)).json();
  assert.equal(page.data[0].name, 'Latte');
  assert.equal(page.pagination.total, 2);
  for (const q of ['limit=0', 'limit=1.5', 'limit=abc', 'offset=-1', 'limit=101']) {
    assert.equal((await fetch(`${base}/api/menu?${q}`)).status, 422, q);
  }
});

test('ObjectId: malformed 422, well-formed but missing 404', async () => {
  assert.equal((await fetch(`${base}/api/menu/${oid(1)}`)).status, 200);
  assert.equal((await fetch(`${base}/api/menu/1`)).status, 422);
  assert.equal((await fetch(`${base}/api/menu/${oid(999)}`)).status, 404);
});

test('POST /api/menu: 201 + Location, 409 duplicate, 422 unknown fields, 400 bad JSON', async () => {
  const drink = { name: 'Cocoa', nameTh: 'โกโก้', category: 'non-coffee', price: 50, description: 'โกโก้เข้มข้น' };
  const created = await send('/api/menu', 'POST', drink);
  assert.equal(created.status, 201);
  assert.equal(created.headers.get('location'), `/api/menu/${(await created.json()).data.id}`);
  assert.equal((await send('/api/menu', 'POST', { ...drink, name: 'COCOA' })).status, 409);
  const invalid = await send('/api/menu', 'POST', { name: 'x', isAdmin: true, nameKey: 'forced' });
  assert.equal(invalid.status, 422);
  const body = await invalid.json();
  assert.ok(body.errors.isAdmin && body.errors.nameKey && body.errors.price);
  assert.equal(body.requestId, invalid.headers.get('x-request-id'));
  assert.equal((await send('/api/menu', 'POST', '{')).status, 400);
});

test('orders: snapshot unitPrice, CRUD 201/200/204/404, NoSQL operator rejected', async () => {
  const created = await send('/api/orders', 'POST', { customerName: 'Poom', menuId: oid(2), quantity: 2, temperature: 'iced' });
  assert.equal(created.status, 201);
  const { data: order } = await created.json();
  assert.equal(order.unitPrice, 55);

  store.menu[1].price = 60; // ร้านขึ้นราคาลาเต้
  assert.equal(store.orders[0].unitPrice, 55, 'old order keeps the price at order time');

  const patched = await send(`/api/orders/${order.id}`, 'PATCH', { quantity: 3 });
  assert.equal((await patched.json()).data.quantity, 3);
  assert.equal((await send(`/api/orders/${order.id}`, 'PATCH', { unitPrice: 1 })).status, 422);
  assert.equal((await del(`/api/orders/${order.id}`)).status, 204);
  assert.equal((await del(`/api/orders/${order.id}`)).status, 404);

  const missingMenu = await send('/api/orders', 'POST', { customerName: 'Poom', menuId: oid(999), quantity: 1, temperature: 'hot' });
  assert.equal(missingMenu.status, 422);
  const injection = await send('/api/orders', 'POST', { customerName: { $ne: '' }, menuId: { $gt: '' }, quantity: 1, temperature: 'hot' });
  assert.equal(injection.status, 422);
});

test('staff PIN: customers can order, only staff can add menu / change status / delete', async () => {
  const drink = { name: 'Espresso', nameTh: 'เอสเปรสโซ', category: 'coffee', price: 40, description: 'เข้ม' };
  assert.equal((await send('/api/menu', 'POST', drink, null)).status, 401);
  assert.equal((await send('/api/menu', 'POST', drink, 'wrong')).status, 401);
  assert.equal((await fetch(`${base}/api/staff/check`, { headers: { 'X-Staff-Pin': '2468' } })).status, 204);
  assert.equal((await fetch(`${base}/api/staff/check`)).status, 401);

  const created = await send('/api/orders', 'POST', { customerName: 'Mint', menuId: oid(1), quantity: 1, temperature: 'hot' }, null);
  assert.equal(created.status, 201);
  const { data: order } = await created.json();
  assert.equal(order.status, 'pending');

  assert.equal((await send(`/api/orders/${order.id}`, 'PATCH', { status: 'ready' }, null)).status, 401);
  assert.equal((await del(`/api/orders/${order.id}`, null)).status, 401);
  const ready = await send(`/api/orders/${order.id}`, 'PATCH', { status: 'ready' });
  assert.equal((await ready.json()).data.status, 'ready');
  assert.equal((await send(`/api/orders/${order.id}`, 'PATCH', { status: 'lost' })).status, 422);
});

test('PATCH /api/menu/:id price: staff only, 1–500 integer, 404, old orders keep unitPrice', async () => {
  const americano = oid(1);
  const before = await send('/api/orders', 'POST', { customerName: 'Fah', menuId: americano, quantity: 2, temperature: 'hot' }, null);
  const { data: oldOrder } = await before.json();
  const oldPrice = oldOrder.unitPrice;

  // ไม่มี PIN / PIN ผิด → 401 และราคาไม่เปลี่ยน
  assert.equal((await send(`/api/menu/${americano}`, 'PATCH', { price: 99 }, null)).status, 401);
  assert.equal((await send(`/api/menu/${americano}`, 'PATCH', { price: 99 }, 'wrong')).status, 401);
  assert.equal(store.menu[0].price, oldPrice);

  // ราคาผิด → 422
  for (const body of [{ price: 0 }, { price: 501 }, { price: 12.5 }, { price: '60' }, {}, { price: 60, name: 'x' }, [60]]) {
    const response = await send(`/api/menu/${americano}`, 'PATCH', body);
    assert.equal(response.status, 422, JSON.stringify(body));
  }
  const unknown = await (await send(`/api/menu/${americano}`, 'PATCH', { price: 60, name: 'x' })).json();
  assert.ok(unknown.errors.name);
  assert.equal(store.menu[0].price, oldPrice);

  // ไม่เจอเมนู → 404, id ผิดรูป → 422
  assert.equal((await send(`/api/menu/${oid(999)}`, 'PATCH', { price: 60 })).status, 404);
  assert.equal((await send('/api/menu/1', 'PATCH', { price: 60 })).status, 422);

  // พนักงานแก้ได้ ขอบ 1 และ 500 ผ่าน
  assert.equal((await send(`/api/menu/${americano}`, 'PATCH', { price: 1 })).status, 200);
  assert.equal((await send(`/api/menu/${americano}`, 'PATCH', { price: 500 })).status, 200);
  const updated = await send(`/api/menu/${americano}`, 'PATCH', { price: oldPrice + 5 });
  assert.equal(updated.status, 200);
  const { data: item } = await updated.json();
  assert.equal(item.id, americano);
  assert.equal(item.price, oldPrice + 5);
  assert.equal((await (await fetch(`${base}/api/menu/${americano}`)).json()).data.price, oldPrice + 5);

  // ออร์เดอร์เก่ายังเป็นราคาเดิม ออร์เดอร์ใหม่ได้ราคาใหม่
  const list = await (await fetch(`${base}/api/orders`)).json();
  assert.equal(list.data.find(o => o.id === oldOrder.id).unitPrice, oldPrice);
  const after = await send('/api/orders', 'POST', { customerName: 'Fah', menuId: americano, quantity: 1, temperature: 'hot' }, null);
  assert.equal((await after.json()).data.unitPrice, oldPrice + 5);
});

test('placeholder PIN from .env.example is never accepted', async () => {
  const s = createApp({ store: fakeStore(), staffPin: 'change-me' }).listen(0, '127.0.0.1');
  await once(s, 'listening');
  const response = await fetch(`http://127.0.0.1:${s.address().port}/api/orders/${oid(1)}`, { method: 'DELETE', headers: { 'X-Staff-Pin': 'change-me' } });
  s.close();
  assert.equal(response.status, 401);
});

test('orders list is paginated (default 50, max 100)', async () => {
  const body = await (await fetch(`${base}/api/orders`)).json();
  assert.equal(body.pagination.limit, 50);
  assert.equal((await fetch(`${base}/api/orders?limit=101`)).status, 422);
});

test('500 hides internal error details', async () => {
  const boom = async () => { throw new Error('mongodb://private-user:secret@private-host'); };
  const s = createApp({ store: { ...fakeStore(), listOrders: boom } }).listen(0, '127.0.0.1');
  await once(s, 'listening');
  const response = await fetch(`http://127.0.0.1:${s.address().port}/api/orders`);
  const text = await response.text();
  s.close();
  assert.equal(response.status, 500);
  assert.doesNotMatch(text, /secret|private-host/);
});
