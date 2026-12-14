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
| `scripts/smoke-test.js`, `package.json` (ราก), `.github/workflows/ci.yml` | 12 | npm scripts รวม, smoke test, CI |
| `infra/` | 13 | Docker Compose (db + api + web), วิธี deploy และ rollback |
| `docs/LearningJourneyDataset.md`, `docs/PromptPlaybook.md`, `data/*.jsonl` | 14 | Learning Journey 16 entries, สูตร prompt, JSONL |
| `docs/Outline.md`, `docs/DataDictionary.md` | 16 | demo script, oral defense, data dictionary |
| `docs/ReasoningTrace.md` | ทุก lab | test case และหลักฐานของ Lab 01–15 (Lab 11 security, Lab 15 performance อยู่ในไฟล์นี้) |

## เปิดร้านจริง (คำสั่งเดียว)

ต้องมี Docker Desktop เปิดอยู่ แล้วที่ราก repo:

```bash
cp .env.example .env     # แก้ STAFF_PIN เป็นเลขของร้าน (ห้าม commit .env)
npm run shop             # build + เปิด db/api/web + ใส่เมนูเริ่มต้น
```

เปิด http://localhost:8080
- **ลูกค้า**: ดูเมนู สั่งเครื่องดื่ม เห็นสถานะออร์เดอร์ (รอทำ → กำลังทำ → เสร็จแล้ว รับได้เลย → รับแล้ว) หน้าจอรีเฟรชเองทุก 15 วินาที
- **พนักงาน**: ใส่ PIN ที่หัวเว็บ จะเห็นปุ่มเลื่อนสถานะ แก้จำนวน ลบออร์เดอร์ และเพิ่มเมนู

ปิดร้าน `npm run shop:stop` (ข้อมูลยังอยู่) · ดู log `npm run shop:logs`

![โหมดพนักงาน](docs/screenshots/staff-mode.png)

## วิธีรัน (ทีละ lab)

Lab 01–04: เปิด `index.html` ใน browser

Lab 05:

```bash
cd 05-api-async-crud && npm start            # http://127.0.0.1:3000
```

Lab 10 (แอปเต็ม): เปิดสอง terminal

```bash
cd 10-mongodb-coffee-api && npm ci
cp .env.example .env            # ใส่ URI Atlas ของตัวเอง (หรือ npm run db:up) และ STAFF_PIN
npm run db:check && npm run seed
npm run dev                     # API ที่ port 3001

cd coffee-shop-react && npm ci && npm run dev   # หน้าเว็บที่ port 5173
```

ดูเวอร์ชัน Lab 09 (ไม่มีฐานข้อมูล): `cd 09-express-coffee-api && npm install && npm run dev` (React ตั้งแต่ Lab 10 ใช้ id แบบ ObjectId จึงคู่กับ API ของ Lab 10)

### รันทั้งหมดด้วยคำสั่งเดียว (ที่ราก repo, Lab 12)

```bash
npm ci && npm run install:all
npm run dev        # API 3001 + React 5173
npm test           # unit test ของ Lab 09 และ Lab 10
npm run smoke      # ตรวจ 5 ข้อ ต้องผ่านทั้งหมด
```

### รันด้วย Docker (Lab 13)

ดู [infra/DEPLOYMENT.md](infra/DEPLOYMENT.md) แล้วเปิด http://127.0.0.1:8080/

## Handoff

Known limitations:
- พนักงานใช้ PIN เดียวร่วมกัน (header `X-Staff-Pin`) ยังไม่มีบัญชีแยกรายคน และไม่มีการจำกัดจำนวนครั้งที่เดา PIN ผิด
- หน้าเว็บแสดงแค่ 50 ออร์เดอร์ล่าสุด และยังไม่มีระบบจ่ายเงิน
- ยังไม่ deploy ขึ้น cloud จริง ซ้อมด้วย Docker Compose บนเครื่อง
- React ตั้งแต่ Lab 10 ใช้ id แบบ ObjectId จึงใช้คู่กับ `09-express-coffee-api` ไม่ได้แล้ว

If continuing this project:
1. เปลี่ยน PIN ร่วมเป็นบัญชีพนักงานรายคน + จำกัดการเดา PIN (rate limit)
2. ซ่อนออร์เดอร์ที่ "รับแล้ว" เกิน 1 ชั่วโมง และสรุปยอดขายรายวัน
3. Deploy compose ใน `infra/` ขึ้น VM/cloud และใช้ Atlas แทนกล่อง db

## Reflection

> เขียนด้วยคำของตัวเองก่อนส่ง (คำถามจาก Lab 16)

1. ตอนต้นภาคเข้าใจเว็บอย่างไร ตอนนี้เปลี่ยนไปอย่างไร
2. bug ใดสอนมากที่สุด
3. AI ช่วยอะไร และตรวจอย่างไร
4. ถ้าทำต่ออีก 1 เดือน จะทำอะไร
