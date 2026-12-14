import { test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MenuItem } from '../src/models/MenuItem.js';
import { Order } from '../src/models/Order.js';

test('MenuItem schema rules', () => {
  const valid = { name: 'Latte', nameTh: 'ลาเต้', category: 'coffee', price: 55, description: 'x', nameKey: 'latte' };
  assert.equal(new MenuItem(valid).validateSync(), undefined);
  assert.ok(new MenuItem({ ...valid, category: 'tea' }).validateSync()?.errors.category);
  assert.ok(new MenuItem({ ...valid, price: 1.5 }).validateSync()?.errors.price);
  assert.ok(new MenuItem({ ...valid, name: 'ab' }).validateSync()?.errors.name);
});

test('Order schema rules', () => {
  const valid = { customerName: 'Poom', menuId: new mongoose.Types.ObjectId(), unitPrice: 55, quantity: 2, temperature: 'iced' };
  assert.equal(new Order(valid).validateSync(), undefined);
  assert.ok(new Order({ ...valid, quantity: 11 }).validateSync()?.errors.quantity);
  assert.ok(new Order({ ...valid, temperature: 'warm' }).validateSync()?.errors.temperature);
  assert.ok(new Order({ ...valid, unitPrice: undefined }).validateSync()?.errors.unitPrice);
});
