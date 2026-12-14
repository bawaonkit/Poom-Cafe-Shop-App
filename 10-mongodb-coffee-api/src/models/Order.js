import mongoose from 'mongoose';

// ออร์เดอร์อ้างเมนูด้วย menuId (reference) แต่ "คัดลอก" ราคาตอนสั่งเก็บไว้ (unitPrice)
// เหมือน ORDER_ITEM ใน ER ร้านหนังสือ: ร้านขึ้นราคาลาเต้ทีหลัง ยอดของออร์เดอร์เก่าต้องไม่เปลี่ยน
const orderSchema = new mongoose.Schema({
  customerName: { type: String, required: true, trim: true, minlength: 2 },
  menuId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  unitPrice: { type: Number, required: true, min: 1 },
  quantity: { type: Number, required: true, min: 1, max: 10, validate: Number.isInteger },
  temperature: { type: String, required: true, enum: ['hot', 'iced', 'frappe'] },
  comment: { type: String, default: '', trim: true },
}, { timestamps: true, bufferCommands: false });

export const Order = mongoose.model('Order', orderSchema);
