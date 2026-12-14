import { MenuItem } from './models/MenuItem.js';
import { Order } from './models/Order.js';

// ส่งออกเฉพาะ field ที่ React ใช้ ไม่ส่ง _id, __v, nameKey ออกไป
export const toApiMenuItem = doc => ({
  id: String(doc._id), name: doc.name, nameTh: doc.nameTh,
  category: doc.category, price: doc.price, description: doc.description,
});
export const toApiOrder = doc => ({
  id: String(doc._id), customerName: doc.customerName, menuId: String(doc.menuId),
  unitPrice: doc.unitPrice, quantity: doc.quantity, temperature: doc.temperature,
  comment: doc.comment, status: doc.status ?? 'pending', createdAt: doc.createdAt.toISOString(), updatedAt: doc.updatedAt.toISOString(),
});

// store = ชั้นเดียวที่คุยกับ MongoDB; app.js ไม่รู้จัก Mongoose (test จึงใส่ store ปลอมได้)
export function createStore() {
  return {
    async listMenu({ limit, offset }) {
      const [docs, total] = await Promise.all([
        MenuItem.find().sort({ _id: 1 }).skip(offset).limit(limit),
        MenuItem.countDocuments(),
      ]);
      return { items: docs.map(toApiMenuItem), total };
    },
    async findMenu(id) {
      const doc = await MenuItem.findById(id);
      return doc ? toApiMenuItem(doc) : null;
    },
    async insertMenu(input) {
      const doc = await MenuItem.create({ ...input, nameKey: input.name.toLowerCase() });
      return toApiMenuItem(doc);
    },
    async updateMenuPrice(id, price) {
      const doc = await MenuItem.findByIdAndUpdate(id, { $set: { price } }, { new: true, runValidators: true });
      return doc ? toApiMenuItem(doc) : null;
    },
    async listOrders({ limit, offset }) {
      // ดึงล่าสุดก่อน แล้วกลับลำดับให้เก่า → ใหม่ เหมือนเดิมบนหน้าเว็บ
      const [docs, total] = await Promise.all([
        Order.find().sort({ createdAt: -1, _id: -1 }).skip(offset).limit(limit),
        Order.countDocuments(),
      ]);
      return { items: docs.reverse().map(toApiOrder), total };
    },
    async insertOrder(input) {
      return toApiOrder(await Order.create(input));
    },
    async findOrder(id) {
      const doc = await Order.findById(id);
      return doc ? toApiOrder(doc) : null;
    },
    // expectedStatus: อัปเดตเฉพาะเมื่อสถานะยังเป็นค่าที่อ่านไว้ (ออร์เดอร์เก่าที่ไม่มี status นับเป็น pending)
    async updateOrder(id, changes, expectedStatus) {
      const filter = { _id: id };
      if (expectedStatus) filter.status = expectedStatus === 'pending' ? { $in: ['pending', null] } : expectedStatus;
      const doc = await Order.findOneAndUpdate(filter, { $set: changes }, { new: true, runValidators: true });
      return doc ? toApiOrder(doc) : null;
    },
    async removeOrder(id) {
      return (await Order.findByIdAndDelete(id)) !== null;
    },
  };
}
