import express from 'express';
import { randomUUID } from 'node:crypto';
import { createStore } from './store.js';

const CATEGORIES = ['coffee', 'non-coffee'];
const TEMPERATURES = ['hot', 'iced', 'frappe'];
const MENU_FIELDS = ['name', 'nameTh', 'category', 'price', 'description'];
const ORDER_FIELDS = ['customerName', 'menuId', 'quantity', 'temperature', 'comment'];

function problem(res, status, title, errors) {
  return res
    .status(status)
    .type('application/problem+json')
    .json({ type: 'about:blank', title, status, requestId: res.locals.requestId, ...(errors && { errors }) });
}

const isObject = body => typeof body === 'object' && body !== null && !Array.isArray(body);
// Lab 10: id เปลี่ยนจากเลข 1, 2, 3 เป็น ObjectId 24 ตัวอักษร hex
const isObjectId = text => typeof text === 'string' && /^[0-9a-fA-F]{24}$/.test(text);
const parseInteger = text => (/^\d+$/.test(text) ? Number(text) : NaN);

function unknownFields(body, allowed) {
  const errors = {};
  for (const key of Object.keys(body)) if (!allowed.includes(key)) errors[key] = ['Unknown field'];
  return errors;
}

function readMenuItem(body) {
  if (!isObject(body)) return { errors: { body: ['Send a JSON object'] } };
  const errors = unknownFields(body, MENU_FIELDS);
  const text = key => (typeof body[key] === 'string' ? body[key].trim() : '');
  const value = { name: text('name'), nameTh: text('nameTh'), category: body.category, price: body.price, description: text('description') };
  if (value.name.length < 3) errors.name = ['Use at least 3 characters'];
  if (!value.nameTh) errors.nameTh = ['Required'];
  if (!value.description) errors.description = ['Required'];
  if (!CATEGORIES.includes(value.category)) errors.category = [`Use one of: ${CATEGORIES.join(', ')}`];
  if (!Number.isInteger(value.price) || value.price < 1 || value.price > 500) errors.price = ['Use an integer from 1 to 500'];
  return Object.keys(errors).length ? { errors } : { value };
}

// ตรวจรูปแบบของออร์เดอร์ (ยังไม่ถาม DB) — partial = PATCH แก้ได้แค่บาง field
function readOrder(body, { partial = false } = {}) {
  if (!isObject(body)) return { errors: { body: ['Send a JSON object'] } };
  const allowed = partial ? ['quantity', 'temperature', 'comment'] : ORDER_FIELDS;
  const errors = unknownFields(body, allowed);
  const has = key => !partial || key in body;
  if (partial && Object.keys(body).length === 0) errors.body = ['Send at least one field'];
  if (has('customerName') && (typeof body.customerName !== 'string' || body.customerName.trim().length < 2)) {
    errors.customerName = ['Use at least 2 characters'];
  }
  if (has('menuId') && !isObjectId(body.menuId)) errors.menuId = ['Menu item not found'];
  if (has('quantity') && (!Number.isInteger(body.quantity) || body.quantity < 1 || body.quantity > 10)) {
    errors.quantity = ['Use an integer from 1 to 10'];
  }
  if (has('temperature') && !TEMPERATURES.includes(body.temperature)) {
    errors.temperature = [`Use one of: ${TEMPERATURES.join(', ')}`];
  }
  if ('comment' in body && typeof body.comment !== 'string') errors.comment = ['Must be a string'];
  if (Object.keys(errors).length) return { errors };
  const value = {};
  for (const key of allowed) if (key in body) value[key] = typeof body[key] === 'string' ? body[key].trim() : body[key];
  return { value };
}

export function createApp({ store = createStore() } = {}) {
  const app = express();
  app.disable('x-powered-by');

  // request ID + log method/path/status/duration (ไม่ log body)
  app.use((req, res, next) => {
    res.locals.requestId = randomUUID();
    res.set('X-Request-Id', res.locals.requestId);
    const started = performance.now();
    res.on('finish', () => {
      if (process.env.NODE_ENV === 'test') return;
      console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${(performance.now() - started).toFixed(1)}ms`);
    });
    next();
  });
  app.use(express.json({ limit: '100kb', strict: false }));

  app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'poom-cafe-api' }));

  // อ่าน limit/offset จาก query; ผิด → คืน errors (ใช้ทั้งเมนูและออร์เดอร์)
  function readPage(query, defaultLimit) {
    const errors = {};
    const limit = query.limit === undefined ? defaultLimit : parseInteger(String(query.limit));
    const offset = query.offset === undefined ? 0 : parseInteger(String(query.offset));
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) errors.limit = ['Use an integer from 1 to 100'];
    if (!Number.isSafeInteger(offset)) errors.offset = ['Use an integer of 0 or more'];
    return Object.keys(errors).length ? { errors } : { limit, offset };
  }

  app.get('/api/menu', async (req, res) => {
    const { limit, offset, errors } = readPage(req.query, 20);
    if (errors) return problem(res, 422, 'Invalid query', errors);
    const { items, total } = await store.listMenu({ limit, offset });
    res.json({ data: items, pagination: { limit, offset, total } });
  });

  // ตรวจ :id ก่อนทุก route ที่มี :id — ผิดรูป 422 (ยังไม่ถาม DB)
  app.param('id', (_req, res, next, id) => {
    if (!isObjectId(id)) return problem(res, 422, 'Invalid input', { id: ['Use a 24-character ObjectId'] });
    next();
  });

  app.get('/api/menu/:id', async (req, res) => {
    const item = await store.findMenu(req.params.id);
    if (!item) return problem(res, 404, 'Menu item not found');
    res.json({ data: item });
  });

  app.post('/api/menu', async (req, res) => {
    const { value, errors } = readMenuItem(req.body);
    if (errors) return problem(res, 422, 'Invalid input', errors);
    const item = await store.insertMenu(value); // ชื่อซ้ำ → unique index → error 11000 → 409 ด้านล่าง
    res.status(201).location(`/api/menu/${item.id}`).json({ data: item });
  });

  // Lab 15: ไม่ส่งออร์เดอร์ทั้งหมดในครั้งเดียว (ร้านเปิดนานออร์เดอร์จะโตไม่หยุด) ส่งล่าสุด 50 รายการเป็นค่าเริ่มต้น
  app.get('/api/orders', async (req, res) => {
    const { limit, offset, errors } = readPage(req.query, 50);
    if (errors) return problem(res, 422, 'Invalid query', errors);
    const { items, total } = await store.listOrders({ limit, offset });
    res.json({ data: items, pagination: { limit, offset, total } });
  });

  app.post('/api/orders', async (req, res) => {
    const { value, errors } = readOrder(req.body);
    if (errors) return problem(res, 422, 'Invalid order', errors);
    const menuItem = await store.findMenu(value.menuId);
    if (!menuItem) return problem(res, 422, 'Invalid order', { menuId: ['Menu item not found'] });
    const order = await store.insertOrder({ comment: '', ...value, unitPrice: menuItem.price });
    res.status(201).location(`/api/orders/${order.id}`).json({ data: order });
  });

  app.patch('/api/orders/:id', async (req, res) => {
    const { value, errors } = readOrder(req.body, { partial: true });
    if (errors) return problem(res, 422, 'Invalid order', errors);
    const order = await store.updateOrder(req.params.id, value);
    if (!order) return problem(res, 404, 'Order not found');
    res.json({ data: order });
  });

  app.delete('/api/orders/:id', async (req, res) => {
    if (!(await store.removeOrder(req.params.id))) return problem(res, 404, 'Order not found');
    res.status(204).end();
  });

  app.use((_req, res) => problem(res, 404, 'Endpoint not found'));

  // error handler: ไม่ส่งรายละเอียดภายใน (อาจมี URI/รหัสผ่านของ DB) ให้ client
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') return problem(res, 400, 'Invalid JSON');
    if (error.type === 'entity.too.large') return problem(res, 413, 'Request body too large');
    if (error.code === 11000) return problem(res, 409, 'Menu item already exists', { name: ['This drink is already on the menu'] });
    if (error.name === 'ValidationError') return problem(res, 422, 'Invalid input');
    console.error(res.locals.requestId, error.name);
    return problem(res, 500, 'Internal server error');
  });
  return app;
}
