# Outline — Final demo และ oral defense (Poom Café)

## Demo script (5–7 นาที)

| นาที | หัวข้อ | พูด / ทำ |
|---|---|---|
| 0:00 | 1. ปัญหาและผู้ใช้ | ร้านกาแฟเล็ก ๆ อยากให้ลูกค้าดูเมนูและสั่งเครื่องดื่มได้ พนักงานเห็นออร์เดอร์ แก้จำนวน ลบได้ และข้อมูลไม่หายตอนปิดร้าน |
| 0:40 | 2. ทำไมร้านกาแฟ | ต่อยอดจาก Course Book Explorer ในห้อง (Lab 2 ให้ทำ Coffee Shop App) แล้วสร้างทีละ Lab จนครบ 16 ดูได้จาก `git log` |
| 1:10 | 3. Architecture | `React (5173) → Vite proxy → Express (3001) → Mongoose → MongoDB` React ไม่คุยกับ DB ตรง |
| 2:00 | 4. Demo หลัก | `npm run dev` → ค้นหา "latte" → สั่ง ลาเต้ เย็น 2 แก้ว → กด + เป็น 3 → ปิด/เปิด API → ออร์เดอร์ยังอยู่ → ลบ |
| 3:30 | 5. Validation / error | ส่งฟอร์มไม่เลือกแบบ → error ใต้ช่อง; curl `/api/menu/1` → 422, ObjectId ที่ไม่มี → 404; เพิ่มเมนูชื่อซ้ำ → 409; ปิด API → หน้าเว็บแสดง error |
| 4:30 | 6. Security / privacy | ไม่ทำ login + เหตุผล + ความเสี่ยง; client ตั้งราคาเองไม่ได้; `.env` ไม่อยู่ใน Git |
| 5:10 | 7. Learning dataset | LJ-016: อ่าน ER แล้วเจอบั๊กยอดเงิน; LJ-015: ไม่รับคำแนะนำ AI ที่ไม่ตรงกับชิ้นงาน |
| 5:50 | 8. Limitation / next step | ยังไม่มี login พนักงาน, ยังไม่ deploy ขึ้น cloud จริง (ซ้อมด้วย Docker แล้ว), ออร์เดอร์ยังไม่มีสถานะ "ทำเสร็จแล้ว" |

ก่อน demo: เปิด MongoDB (`npm run db:up --prefix 10-mongodb-coffee-api` หรือใช้ Atlas) แล้ว `npm run smoke` ต้องผ่าน 5/5

## เตรียมตอบ oral defense

| คำถาม | คำตอบสั้น + ชี้ไฟล์ |
|---|---|
| component ที่แสดงการ์ดเมนูและ props | `coffee-shop-react/src/components/DrinkCard.tsx` รับ props `drink` และมี state `open` ของตัวเอง |
| endpoint ใดสร้างออร์เดอร์ | `POST /api/orders` ใน `10-mongodb-coffee-api/src/app.js` ตอบ 201 + `Location` |
| validation อยู่ frontend หรือ backend | ทั้งสอง: `validateOrder()` ใน `OrderForm.tsx` ช่วยผู้ใช้, `readOrder()` ใน API + Mongoose schema คือด่านจริง เพราะ curl ข้าม frontend ได้ |
| database field ใด sensitive | `orders.customerName` (ใช้ชื่อเล่นพอ) และ `MONGODB_URI` ใน `.env` (ดู DataDictionary.md) |
| ถ้า API ล่ม UI แสดงอะไร | ข้อความ error แทนรายการ และฟอร์มเก็บค่าที่กรอกไว้ (Lab 07) |
| ถ้าต้องเพิ่ม search เพิ่มที่ชั้นไหน | เมนูน้อยค้นใน React ได้ (derived data ใน `MenuPage`) ถ้าเมนูเยอะหรือค้นออร์เดอร์ ให้ทำที่ API `?q=` เพราะ API แบ่งหน้า React เห็นแค่บางส่วน |
| prompt ใดปรับดีขึ้นมากที่สุด | LJ-014: จาก "ช่วยดูดิว่าครบไหม" เป็นขอตาราง lab ละแถวพร้อมหลักฐานและห้ามแก้โค้ด |
| ReasoningTrace ใดตัดสินจาก evidence | Lab 15: วัดได้ว่า `/api/orders` 121 รายการ ~28 KB → เพิ่ม limit → 11.7 KB |
| props ต่างจาก state | props = ใบออร์เดอร์ที่ parent ส่งมา (อ่านอย่างเดียว) · state = สมุดของ component เอง |
| ทำไม id ผิดรูปได้ 422 แต่ไม่พบได้ 404 | `1` ไม่ใช่ ObjectId = client ส่งผิดรูป · ObjectId ถูกรูปแต่ไม่มีใน DB = ไม่พบทรัพยากร |
