# Poom Café — Coffee Shop App

เว็บแอปร้านกาแฟสำหรับฝึกในรายวิชา DTI201 สร้างทีละ lab ตามหนังสือเรียน
(แบบฝึกรายบุคคลที่ใช้ pattern เดียวกับ Course Book Explorer แต่เปลี่ยน domain เป็นร้านกาแฟ)
ดูความคืบหน้าทีละ lab ได้จาก `git log`

## โครงสร้าง

| โฟลเดอร์ / ไฟล์ | Lab | เนื้อหา |
|---|---|---|
| `index.html`, `styles.css`, `script.js` | 01–04 | หน้าเมนูแบบ semantic HTML, CSS responsive, ฟอร์มสั่งเครื่องดื่มที่ validate ด้วย JavaScript |
| `05-api-async-crud/` | 05 | Node server ล้วน: async trace, `requestJson()`, CRUD ออร์เดอร์ |
| `coffee-shop-react/` | 06–10 | React + Vite + TypeScript: component เมนู, ค้นหา, ฟอร์มสั่ง, service layer, เพิ่มเมนู |
| `09-express-coffee-api/` | 09 | Express API: เมนู (pagination, validation, 409/422/404) และออร์เดอร์ เก็บใน array |
| `10-mongodb-coffee-api/` | 10 | Express + MongoDB Atlas: เมนูและออร์เดอร์เก็บถาวร, ออร์เดอร์จำราคาตอนสั่ง, PIN พนักงาน, สถานะออร์เดอร์ |
| `docs/ReasoningTrace.md`, `docs/LearningJourneyDataset.md` | 01–10 | test case และหลักฐานของแต่ละ lab, บันทึกการเรียนรู้ |

## วิธีรัน

Lab 01–04: เปิด `index.html` ใน browser

Lab 05:

```bash
cd 05-api-async-crud && npm start            # http://127.0.0.1:3000
```

### Lab 10 (แอปเต็ม): เปิดสอง terminal

Terminal 1: API

```bash
cd 10-mongodb-coffee-api
npm ci
cp .env.example .env            # ใส่ MONGODB_URI ของ Atlas และ STAFF_PIN ของตัวเอง (ห้าม commit .env)
npm run db:check                # ต้องได้ Database ping: OK
npm run seed                    # ใส่เมนูเริ่มต้น 5 รายการ
npm run dev                     # API ที่ http://127.0.0.1:3001
```

Terminal 2: หน้าเว็บ

```bash
cd coffee-shop-react
npm ci
npm run dev                     # หน้าเว็บที่ http://localhost:5173
```

ทดสอบ: `npm test` ใน `10-mongodb-coffee-api` และ `npm run build` ใน `coffee-shop-react`

ดูเวอร์ชัน Lab 09 (ไม่มีฐานข้อมูล): `cd 09-express-coffee-api && npm install && npm run dev` (React ตั้งแต่ Lab 10 ใช้ id แบบ ObjectId จึงคู่กับ API ของ Lab 10)

## ลูกค้า และ พนักงาน (STAFF_PIN)

- **ลูกค้า** (ไม่ต้องใช้ PIN): ดูเมนู สั่งเครื่องดื่ม และดูสถานะออร์เดอร์ (รอทำ → กำลังทำ → เสร็จแล้ว รับได้เลย → รับแล้ว) หน้าจอรีเฟรชเองทุก 15 วินาที
- **พนักงาน**: กด "🔒 พนักงาน" ที่มุมขวาบน แล้วใส่ PIN ให้ตรงกับ `STAFF_PIN` ใน `10-mongodb-coffee-api/.env` จะทำได้เพิ่ม
  - เลื่อนสถานะออร์เดอร์
  - แก้จำนวนแก้ว (ตอนสถานะยังเป็น "รอทำ") และลบออร์เดอร์
  - เพิ่มเมนูใหม่
  - แก้ราคาเมนู (ปุ่ม "แก้ราคา" บนการ์ดเมนู, จำนวนเต็ม 1–500 บาท) ออร์เดอร์ที่สั่งไปแล้วยังคิดราคาเดิม (`unitPrice`)

API เป็นตัวตรวจ PIN จริง (header `X-Staff-Pin`) ไม่ใช่แค่ซ่อนปุ่มบนหน้าเว็บ ถ้า PIN ผิดหรือไม่ส่งมาจะได้ 401 และถ้า `STAFF_PIN` ยังเป็น `change-me` งานของพนักงานจะถูกปิดทั้งหมด
