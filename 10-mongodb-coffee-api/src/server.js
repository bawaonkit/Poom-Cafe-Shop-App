import mongoose from 'mongoose';
import { MenuItem } from './models/MenuItem.js';
import { connectDatabase, reportDatabaseError } from './db.js';
import { createApp } from './app.js';

try {
  await connectDatabase();
  await MenuItem.init(); // สร้าง unique index ก่อนรับคำขอ
  const port = Number(process.env.PORT ?? 3001);
  // HOST: บนเครื่องใช้ 127.0.0.1; ใน container ต้องเป็น 0.0.0.0 ให้ container อื่นเรียกได้
  createApp().listen(port, process.env.HOST ?? '127.0.0.1', () => {
    console.log(`Poom Café API (MongoDB) on http://localhost:${port}`);
  });
} catch (error) {
  reportDatabaseError(error);
  await mongoose.disconnect();
}
