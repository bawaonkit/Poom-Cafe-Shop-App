import mongoose from 'mongoose';
import { MenuItem } from '../src/models/MenuItem.js';
import { menuSeed } from '../src/menu-seed.js';
import { connectDatabase, reportDatabaseError } from '../src/db.js';

try {
  await connectDatabase();
  await MenuItem.init();
  // upsert + $setOnInsert: รันซ้ำกี่รอบก็ไม่เพิ่มเมนูซ้ำ และไม่ทับราคาที่แก้ไปแล้ว
  for (const item of menuSeed) {
    const nameKey = item.name.toLowerCase();
    await MenuItem.updateOne({ nameKey }, { $setOnInsert: { ...item, nameKey } }, { upsert: true, runValidators: true });
  }
  console.log(`Seed complete. Menu items: ${await MenuItem.countDocuments()}`);
} catch (error) {
  reportDatabaseError(error);
} finally {
  await mongoose.disconnect();
}
