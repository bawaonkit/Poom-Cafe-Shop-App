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
| `10-mongodb-coffee-api/` | 10 | Express + MongoDB: เมนูและออร์เดอร์เก็บถาวร, ออร์เดอร์จำราคาตอนสั่ง |
| `docs/LearningJourneyDataset.md` | ทุก lab | Learning Journey entry ของแต่ละ lab |
| `docs/ReasoningTrace.md` | ทุก lab | test case และหลักฐาน status code |

## วิธีรัน

Lab 01–04: เปิด `index.html` ใน browser

Lab 05:

```bash
cd 05-api-async-crud && npm start            # http://127.0.0.1:3000
```

Lab 10 (แอปเต็ม): เปิดสอง terminal

```bash
cd 10-mongodb-coffee-api && npm ci
cp .env.example .env            # ใส่ URI Atlas ของตัวเอง หรือใช้ Docker: npm run db:up
npm run db:check && npm run seed
npm run dev                     # API ที่ port 3001

cd coffee-shop-react && npm ci && npm run dev   # หน้าเว็บที่ port 5173
```

ดูเวอร์ชัน Lab 09 (ไม่มีฐานข้อมูล): `cd 09-express-coffee-api && npm install && npm run dev` (React ตั้งแต่ Lab 10 ใช้ id แบบ ObjectId จึงคู่กับ API ของ Lab 10)
