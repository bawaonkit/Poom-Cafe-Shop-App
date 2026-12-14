import mongoose from 'mongoose';
import { MenuItem } from './models/MenuItem.js';
import { connectDatabase, reportDatabaseError } from './db.js';
import { createApp } from './app.js';

try {
  await connectDatabase();
  await MenuItem.init(); // สร้าง unique index ก่อนรับคำขอ
  const port = Number(process.env.PORT ?? 3001);
  // ฟังที่ 127.0.0.1 (เข้าได้เฉพาะเครื่องนี้) เปลี่ยนได้ด้วยตัวแปร HOST
  createApp().listen(port, process.env.HOST ?? '127.0.0.1', () => {
    console.log(`Poom Café API (MongoDB) on http://localhost:${port}`);
  });
} catch (error) {
  reportDatabaseError(error);
  await mongoose.disconnect();
}
