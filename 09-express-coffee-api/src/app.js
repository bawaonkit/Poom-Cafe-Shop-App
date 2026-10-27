import express from 'express';
import { randomUUID } from 'node:crypto';
import { menu, orders } from './menu.js';

export const app = express();
app.disable('x-powered-by');

const CATEGORIES = ['coffee', 'non-coffee'];
const ALLOWED_FIELDS = ['name', 'nameTh', 'category', 'price', 'description'];

function problem(res, req, status, title, errors) {
  return res
    .status(status)
    .type('application/problem+json')
    .json({ type: 'about:blank', title, status, requestId: req.requestId, ...(errors && { errors }) });
}

// ข้อความล้วนที่เป็นเลขจำนวนเต็ม เช่น "20" (ปฏิเสธ "1.5", "abc", "")
function parseInteger(text) {
  return /^-?\d+$/.test(text) ? Number(text) : NaN;
}

// Activity 5: request ID + log method/path/status/duration (ไม่ log body)
app.use((req, res, next) => {
  req.requestId = randomUUID();
  res.set('X-Request-Id', req.requestId);
  const started = performance.now();
  res.on('finish', () => {
    const ms = (performance.now() - started).toFixed(1);
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
});
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'poom-cafe-api' });
});

// Activity 2: ตรวจ limit/offset ก่อนแบ่งหน้า
app.get('/api/menu', (req, res) => {
  const errors = {};
  let limit = 20;
  let offset = 0;

  if (req.query.limit !== undefined) {
    limit = parseInteger(String(req.query.limit));
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
      errors.limit = ['Use an integer from 1 to 100'];
    }
  }
  if (req.query.offset !== undefined) {
    offset = parseInteger(String(req.query.offset));
    if (!Number.isSafeInteger(offset) || offset < 0) {
      errors.offset = ['Use an integer of 0 or more'];
    }
  }
  if (Object.keys(errors).length) return problem(res, req, 422, 'Invalid query', errors);

  res.json({ data: menu.slice(offset, offset + limit), pagination: { limit, offset, total: menu.length } });
});

// Activity 3: ID ผิดรูป (422) ต่างจาก ID ถูกแต่ไม่พบ (404)
app.get('/api/menu/:id', (req, res) => {
  const id = parseInteger(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return problem(res, req, 422, 'Invalid input', { id: ['Use a positive integer'] });
  }
  const item = menu.find(drink => drink.id === id);
  if (!item) return problem(res, req, 404, 'Menu item not found');
  res.json({ data: item });
});

// Activity 4: ตรวจ body, กฎชื่อซ้ำ (409) และสร้างทรัพยากร (201 + Location)
function validateMenuItem(body) {
  const errors = {};
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { body: ['Send a JSON object'] };
  }
  for (const key of Object.keys(body)) {
    if (!ALLOWED_FIELDS.includes(key)) errors[key] = ['Unknown field'];
  }
  for (const key of ['name', 'nameTh', 'category', 'description']) {
    if (key in body && typeof body[key] !== 'string') errors[key] = ['Must be a string'];
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const nameTh = typeof body.nameTh === 'string' ? body.nameTh.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';

  if (!errors.name && name.length < 3) errors.name = ['Use at least 3 characters'];
  if (!errors.nameTh && nameTh.length === 0) errors.nameTh = ['Required'];
  if (!errors.description && description.length === 0) errors.description = ['Required'];
  if (!errors.category && !CATEGORIES.includes(body.category)) {
    errors.category = [`Use one of: ${CATEGORIES.join(', ')}`];
  }
  if (!Number.isInteger(body.price) || body.price < 1 || body.price > 500) {
    errors.price = ['Use an integer from 1 to 500'];
  }
  return Object.keys(errors).length
    ? errors
    : { value: { name, nameTh, category: body.category, price: body.price, description } };
}

app.post('/api/menu', (req, res) => {
  const result = validateMenuItem(req.body);
  if (!result.value) return problem(res, req, 422, 'Invalid input', result);

  const input = result.value;
  const duplicate = menu.some(drink => drink.name.toLowerCase() === input.name.toLowerCase());
  if (duplicate) {
    return problem(res, req, 409, 'Menu item already exists', { name: ['This drink is already on the menu'] });
  }

  const id = Math.max(0, ...menu.map(drink => drink.id)) + 1;
  const item = { id, ...input };
  menu.push(item);
  res.status(201).location(`/api/menu/${id}`).json({ data: item });
});

// ต่อยอด: ย้ายออร์เดอร์จาก Lab 05 มาไว้ใน Express (ตัวอย่าง /api/orders ของหนังสือบทที่ 8)
const TEMPERATURES = ['hot', 'iced', 'frappe'];
const ORDER_FIELDS = ['customerName', 'menuId', 'quantity', 'temperature', 'comment'];

function validateOrder(body, { partial = false } = {}) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { body: ['Send a JSON object'] };
  }
  const errors = {};
  const allowed = partial ? ['quantity', 'temperature', 'comment'] : ORDER_FIELDS;
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) errors[key] = ['Unknown field'];
  }
  const has = key => !partial || key in body;
  if (has('customerName') && (typeof body.customerName !== 'string' || body.customerName.trim().length < 2)) {
    errors.customerName = ['Use at least 2 characters'];
  }
  if (has('menuId') && !menu.some(drink => drink.id === body.menuId)) {
    errors.menuId = ['Menu item not found'];
  }
  if (has('quantity') && (!Number.isInteger(body.quantity) || body.quantity < 1 || body.quantity > 10)) {
    errors.quantity = ['Use an integer from 1 to 10'];
  }
  if (has('temperature') && !TEMPERATURES.includes(body.temperature)) {
    errors.temperature = [`Use one of: ${TEMPERATURES.join(', ')}`];
  }
  if ('comment' in body && typeof body.comment !== 'string') errors.comment = ['Must be a string'];
  return errors;
}

function findOrder(req, res) {
  const id = parseInteger(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    problem(res, req, 422, 'Invalid input', { id: ['Use a positive integer'] });
    return null;
  }
  const order = orders.find(item => item.id === id);
  if (!order) problem(res, req, 404, 'Order not found');
  return order ?? null;
}

app.get('/api/orders', (req, res) => {
  res.json({ data: orders });
});

app.post('/api/orders', (req, res) => {
  const errors = validateOrder(req.body);
  if (Object.keys(errors).length) return problem(res, req, 422, 'Invalid order', errors);
  const now = new Date().toISOString();
  const order = {
    id: Math.max(0, ...orders.map(item => item.id)) + 1,
    customerName: req.body.customerName.trim(),
    menuId: req.body.menuId,
    quantity: req.body.quantity,
    temperature: req.body.temperature,
    comment: (req.body.comment ?? '').trim(),
    createdAt: now,
    updatedAt: now,
  };
  orders.push(order);
  res.status(201).location(`/api/orders/${order.id}`).json({ data: order });
});

app.patch('/api/orders/:id', (req, res) => {
  const order = findOrder(req, res);
  if (!order) return;
  const errors = validateOrder(req.body, { partial: true });
  if (Object.keys(errors).length) return problem(res, req, 422, 'Invalid order', errors);
  Object.assign(order, req.body, { updatedAt: new Date().toISOString() });
  res.json({ data: order });
});

app.delete('/api/orders/:id', (req, res) => {
  const order = findOrder(req, res);
  if (!order) return;
  orders.splice(orders.indexOf(order), 1);
  res.status(204).end();
});

app.use((req, res) => {
  problem(res, req, 404, 'Endpoint not found');
});

// Activity 5: JSON พังจาก express.json → 400; อย่างอื่น → 500 โดยไม่ส่งรายละเอียดภายในให้ client
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') return problem(res, req, 400, 'Invalid JSON');
  console.error(req.requestId, error);
  problem(res, req, 500, 'Internal server error');
});
