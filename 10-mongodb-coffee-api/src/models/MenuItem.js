import mongoose from 'mongoose';

// เมนูหนึ่งรายการ = document หนึ่งใบใน collection menuitems
const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 3 },
  nameTh: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ['coffee', 'non-coffee'] },
  price: { type: Number, required: true, min: 1, max: 500, validate: Number.isInteger },
  description: { type: String, required: true, trim: true },
  nameKey: { type: String, required: true }, // ชื่อตัวพิมพ์เล็ก ใช้กันชื่อซ้ำ
}, { timestamps: true, bufferCommands: false });
menuItemSchema.index({ nameKey: 1 }, { unique: true });

export const MenuItem = mongoose.model('MenuItem', menuItemSchema);
