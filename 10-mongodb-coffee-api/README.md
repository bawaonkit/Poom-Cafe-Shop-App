# Lab 10 — Express + MongoDB API ของ Poom Café

```bash
npm ci
cp .env.example .env     # ใส่ URI Atlas ของตัวเอง
npm run db:check         # Database ping: OK
npm run seed             # เมนู 5 รายการ (รันซ้ำได้ ไม่เพิ่มซ้ำ)
npm run dev              # http://127.0.0.1:3001
npm test                 # unit test (store ปลอม ไม่ต้องมี DB)
MONGODB_URI="<URI ของคุณ>" npm run test:integration   # ต้องมี MongoDB จริง (สร้างฐานชั่วคราวแล้วลบ)
```

## ข้อตกลง API

| คำขอ | ผลสำเร็จ | กรณีอื่น |
|---|---|---|
| `GET /health` | 200 `{status, service}` | — |
| `GET /api/menu?limit=20&offset=0` | 200 `{data, pagination}` | 422 query ผิด |
| `GET /api/menu/:id` | 200 `{data}` | 422 id ไม่ใช่ ObjectId; 404 ไม่พบ |
| `POST /api/menu` 🔒 | 201 `{data}` + `Location` | 401 ไม่มี PIN; 400 JSON พัง; 422 ฟิลด์ผิด; 409 ชื่อซ้ำ |
| `PATCH /api/menu/:id` 🔒 | 200 `{data}` แก้ได้แค่ `price` (จำนวนเต็ม 1–500) ออร์เดอร์เก่าไม่เปลี่ยน | 401 ไม่มี PIN; 422 ราคาผิด/id ผิดรูป; 404 ไม่พบ |
| `GET /api/orders?limit=50&offset=0` | 200 `{data, pagination}` ล่าสุด 50 รายการ | 422 query ผิด |
| `POST /api/orders` | 201 `{data}` + `Location`, `unitPrice` = ราคาเมนูตอนสั่ง | 422 ฟิลด์ผิด / ไม่พบเมนู |
| `PATCH /api/orders/:id` 🔒 | 200 `{data}` แก้ได้แค่ `quantity`, `temperature`, `comment`, `status` | 401 / 404 / 422; 409 สถานะถอยหลัง/ข้ามขั้น หรือแก้จำนวน/แบบ/หมายเหตุหลังเริ่มทำแล้ว |
| `DELETE /api/orders/:id` 🔒 | 204 | 401 / 404 / 422 |
| `GET /api/staff/check` 🔒 | 204 (PIN ถูก) | 401 |
| endpoint อื่น | — | 404 problem JSON |

🔒 = ต้องส่ง header `X-Staff-Pin` ให้ตรงกับ `STAFF_PIN` ใน `.env` (ถ้าไม่ตั้ง หรือยังเป็น `change-me` ทุกคำขอ 🔒 จะได้ 401)
`status` ของออร์เดอร์: `pending` → `preparing` → `ready` → `picked_up` (ออร์เดอร์ใหม่เป็น `pending` เสมอ) เดินหน้าได้ทีละขั้นเท่านั้น และแก้ `quantity`/`temperature`/`comment` ได้เฉพาะตอน `pending` ทั้งสองกฎตรวจที่ API (ยิงตรงก็ได้ 409)

ข้อผิดพลาดใช้ `application/problem+json` และ `requestId` ใน body ตรงกับ header `X-Request-Id` ส่วน 500 ไม่ส่งรายละเอียดภายใน

ต่างจาก Lab 09: id เป็น ObjectId (24 ตัวอักษร), ข้อมูลอยู่ถาวรใน MongoDB, ออร์เดอร์จำราคาตอนสั่ง, `/api/orders` แบ่งหน้า
