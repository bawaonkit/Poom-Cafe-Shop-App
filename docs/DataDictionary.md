# Data Dictionary — Poom Café

ฐานข้อมูล: MongoDB `poom_cafe` (Atlas หรือ Docker) ผ่าน Mongoose ใน `10-mongodb-coffee-api/src/models/`

## `menuitems` (model `MenuItem`)

| Field | ชนิด | บังคับ | กติกา | ส่งออกทาง API | Sensitive |
|---|---|---|---|---|---|
| `_id` | ObjectId | อัตโนมัติ | 24 ตัวอักษร hex | เป็น `id` (string) | ไม่ |
| `name` | String | ✓ | trim, ยาว ≥ 3 | ✓ | ไม่ |
| `nameTh` | String | ✓ | trim | ✓ | ไม่ |
| `category` | String | ✓ | `coffee` / `non-coffee` | ✓ | ไม่ |
| `price` | Number | ✓ | จำนวนเต็ม 1–500 บาท | ✓ | ไม่ |
| `description` | String | ✓ | trim, เขียนเอง | ✓ | ไม่ |
| `nameKey` | String | ✓ | `name` ตัวพิมพ์เล็ก, **unique index** → ชื่อซ้ำได้ 409 | ✗ (ภายใน) | ไม่ |
| `createdAt`, `updatedAt` | Date | อัตโนมัติ | `timestamps` | ✗ | ไม่ |

## `orders` (model `Order`)

| Field | ชนิด | บังคับ | กติกา | ส่งออกทาง API | Sensitive |
|---|---|---|---|---|---|
| `_id` | ObjectId | อัตโนมัติ | | เป็น `id` | ไม่ |
| `customerName` | String | ✓ | trim, ยาว ≥ 2 | ✓ | **ใช่ (เล็กน้อย)** ชื่อลูกค้า ควรใช้ชื่อเล่น ไม่เก็บเบอร์/อีเมล |
| `menuId` | ObjectId | ✓ | reference ไป `menuitems` (แอปตรวจเองว่ามีจริง เพราะ MongoDB ไม่บังคับ FK) | ✓ (string) | ไม่ |
| `unitPrice` | Number | ✓ | ราคาตอนสั่ง คัดลอกจากเมนู client ส่งเองไม่ได้ | ✓ | ไม่ |
| `quantity` | Number | ✓ | จำนวนเต็ม 1–10 | ✓ | ไม่ |
| `temperature` | String | ✓ | `hot` / `iced` / `frappe` (Lab 08) | ✓ | ไม่ |
| `comment` | String | | trim, ค่าเริ่มต้น `""` | ✓ | ไม่ |
| `status` | String | ✓ | `pending` / `preparing` / `ready` / `picked_up` ค่าเริ่มต้น `pending` เปลี่ยนได้เฉพาะพนักงาน | ✓ | ไม่ |
| `createdAt`, `updatedAt` | Date | อัตโนมัติ | | ✓ (ISO string) | ไม่ |

ความสัมพันธ์: เมนู 1 รายการ → ออร์เดอร์ `0..*` (reference `menuId`) · ยอดเงิน = `unitPrice × quantity`

ค่าลับที่ไม่อยู่ในฐานข้อมูลแต่ต้องระวัง: `MONGODB_URI` และ `STAFF_PIN` อยู่ในไฟล์ `.env` เท่านั้น (ไม่ commit) PIN ไม่ถูกเก็บในฐานข้อมูล
