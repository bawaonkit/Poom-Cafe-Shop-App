// integration test: ต้องมี MongoDB จริง (MONGODB_URI) ใช้ฐานชั่วคราวแล้วลบทิ้ง
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { MenuItem } from '../src/models/MenuItem.js';
import { createApp } from '../src/app.js';

process.env.NODE_ENV = 'test';
const uri = process.env.MONGODB_URI;
let server, base;

before(async () => {
  if (!uri) return;
  const dbName = `poom_cafe_test_${randomUUID().slice(0, 8)}`;
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  await MenuItem.init();
  server = createApp({ staffPin: 'test-pin' }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (!uri) return;
  server.close();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

const send = (path, method, body) => fetch(base + path, { method, headers: { 'Content-Type': 'application/json', 'X-Staff-Pin': 'test-pin' }, body: JSON.stringify(body) });

test('menu + order round trip through MongoDB, unique name, price snapshot', { skip: !uri && 'set MONGODB_URI' }, async () => {
  const latte = await (await send('/api/menu', 'POST', { name: 'Latte', nameTh: 'ลาเต้', category: 'coffee', price: 55, description: 'นุ่ม' })).json();
  assert.equal((await send('/api/menu', 'POST', { name: 'LATTE', nameTh: 'ลาเต้', category: 'coffee', price: 55, description: 'ซ้ำ' })).status, 409);

  const created = await send('/api/orders', 'POST', { customerName: 'Poom', menuId: latte.data.id, quantity: 2, temperature: 'hot' });
  assert.equal(created.status, 201);
  const { data: order } = await created.json();

  await MenuItem.updateOne({ _id: latte.data.id }, { price: 60 });
  const list = await (await fetch(`${base}/api/orders?limit=5`)).json();
  assert.equal(list.pagination.total, 1);
  assert.equal(list.data.find(o => o.id === order.id).unitPrice, 55);

  assert.equal((await fetch(`${base}/api/orders/${order.id}`, { method: 'DELETE', headers: { 'X-Staff-Pin': 'test-pin' } })).status, 204);
});
