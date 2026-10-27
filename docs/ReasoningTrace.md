# Reasoning Trace

บันทึกการคิด การทดสอบ และหลักฐานของแต่ละ lab

## Lab 01 — Exit ticket

1. เข้าใจว่า browser เป็น client ส่ง request ไปที่ server แล้วได้ response กลับมาแสดงผล
2. คำสั่ง Git ที่ยังต้องฝึก: `git branch -M main` และการ push ครั้งแรก
3. ก่อน push ต้องตรวจ `git status` ว่าไม่มี `.env`, `node_modules/` หรือไฟล์ที่ไม่ควรขึ้น repo

## Lab 02 — ตรวจ semantic structure

- `lang="th"` และ `meta viewport` มีครบ
- form มี field `customerName`, `menuItem`, `quantity`, `comment` และทุกช่องมี `label`
- เปิดหน้าโดยไม่มี CSS ยังอ่านและใช้งานได้

## Lab 03 — ตรวจ responsive

| ขนาดจอ | ผลที่ตรวจ |
|---|---|
| 360px | การ์ด 1 คอลัมน์ ฟอร์มเต็มความกว้าง ไม่มี horizontal scroll |
| 768px | การ์ด 2 คอลัมน์ |
| 1024px | การ์ด 4 คอลัมน์ |

สีหลัก `#4b2e1e` บนพื้นขาว contrast สูงพอสำหรับข้อความ และปุ่มใช้ตัวอักษรสีขาวบนสีกาแฟเข้ม

## Lab 04 — Test case ของฟอร์มสั่งเครื่องดื่ม

| Case | Input | Expected | ผลจริง |
|---|---|---|---|
| ไม่มีชื่อ | `""` | error "กรุณากรอกชื่อลูกค้า..." | ผ่าน |
| ชื่อเป็นช่องว่าง | `"   "` | error เพราะ `trim()` แล้วว่าง | ผ่าน |
| ไม่เลือกเครื่องดื่ม | menuItem `""` | error "กรุณาเลือกเครื่องดื่ม" | ผ่าน |
| จำนวน 0 | quantity `0` | error จำนวน 1–10 | ผ่าน |
| ข้อมูลถูกต้อง | Poom, Latte, 2 | เพิ่ม "Poom: Latte x 2 = 110 บาท" | ผ่าน |
| submit สองครั้ง | สองออร์เดอร์ | list มีสองรายการ | ผ่าน |

## Lab 05 — Async + CRUD evidence

หนังสือใช้ NPS API แต่งานร้านกาแฟใช้ `/api/menu` เป็น read-only resource แทน จึงไม่มี API key และไม่ต้องใช้ `.env`

Prediction ของ async trace: `1 → 2 → 3 → 4 → 5 → 6` (เพิ่ม `queueMicrotask` เป็นข้อ 4 จึงมาก่อน timer)
ผลจริง: ตรงตามที่ทำนาย

| Case | Method + endpoint | Request body | Status ที่ได้ | หลักฐาน |
|---|---|---|---|---|
| Health | `GET /health` | – | 200 | `{"status":"ok"}` |
| Read | `GET /api/menu?category=coffee` | – | 200 | JSON path `data`, `total: 3` |
| Empty | `GET /api/menu?category=dessert` | – | 200 | `data: []` → UI แสดง empty state |
| Create | `POST /api/orders` | `{"customerName":"Poom","menuId":"latte","quantity":2}` | 201 | `Location: /api/orders/<id>` |
| Update | `PATCH /api/orders/:id` | `{"quantity":3}` | 200 | order ล่าสุด |
| Delete | `DELETE /api/orders/:id` | – | 204 | ไม่มี body |
| ลบซ้ำ | `DELETE /api/orders/:id` | – | 404 | `Order not found` |
| Validation | `POST /api/orders` | `{"customerName":"P","menuId":"x","quantity":0}` | 422 | `errors` 3 ช่อง |
| JSON พัง | `POST /api/orders` | `{` | 400 | `Invalid JSON` |

frontend `minlength` ช่วยผู้ใช้ก่อนส่ง แต่ server validation คือด่านจริง เพราะใครก็ส่ง request ตรงด้วย curl ได้

## Lab 06 — Component tree และผลการค้นหา

```text
App
  MenuPage            (เจ้าของ state: query, reversed)
    DrinkFilters      (props: query, onQueryChange)
    DrinkList         (props: drinks = visibleDrinks)
      DrinkCard x N   (props: drink, state: open)
```

พิมพ์ → `onChange` → `onQueryChange` (= `setQuery`) → render ใหม่ → `filter` → `DrinkList`

| คำค้น | ผลที่ต้องเห็น | ผลจริง |
|---|---|---|
| ว่าง | 5 เมนู | 5 |
| `latte` | 2 (Latte, Matcha Latte) | 2 |
| ` LATTE ` | 2 (trim + ไม่สนตัวพิมพ์) | 2 |
| `ชา` | 2 (ชาไทย, มัทฉะลาเต้ จากหมวด) | 2 |
| `กาแฟ` | 3 | 3 |
| `zzzz` | 0 + empty state | 0, "ไม่พบเมนูที่ค้นหา" |

ปุ่ม "ล้างคำค้น" เรียก `onQueryChange('')` จุดเดียว แล้วเห็นครบ 5 เมนู

## Lab 07 — API contract ที่ React คาดหวัง

ระหว่างพัฒนา Vite proxy ส่ง `/api/*` ไปที่ Lab 05 server (`http://127.0.0.1:3000`) จึงไม่ติด CORS

| Function | Request | Success shape | Error shape |
|---|---|---|---|
| `getOrders()` | `GET /api/orders` | `200` + `Order[]` | problem JSON `{ title, status }` |
| `createOrder()` | `POST /api/orders` | `201` + `Order` | `422` + `errors: { field: string[] }` |
| `updateOrder()` | `PATCH /api/orders/:id` | `200` + `Order` | `404` / `422` |
| `deleteOrder()` | `DELETE /api/orders/:id` | `204` ไม่มี body | `404` |

UI states: `idle → loading → success (มีข้อมูล / empty) | error`

ทำไม Effect ต้องมี cleanup: ใน Strict Mode React เรียก setup → cleanup → setup ตอน development; `controller.abort()` ทำให้ response เก่าไม่มาเขียนทับ state

## Lab 08 — ฝึกโจทย์กลางภาค (field `temperature`)

- field ใหม่อยู่ใน type `Order` และ `NewOrder` (`coffee-shop-react/src/types.ts`)
- validation อยู่ใน `validateOrder()` ของ `OrderForm.tsx` และ `validateOrder()` ใน `05-api-async-crud/server.mjs`
- filter อยู่ใน `OrderPage.tsx` เป็น derived data `visibleOrders`

| Case | Input | Expected | ผลจริง |
|---|---|---|---|
| ไม่เลือกแบบ | Poom, ลาเต้, ไม่เลือก | error "กรุณาเลือกแบบ ร้อน/เย็น/ปั่น" | ผ่าน |
| ข้อมูลถูกต้อง | Poom ลาเต้ เย็น / Mint อเมริกาโน่ ร้อน | badge "เย็น", "ร้อน" | ผ่าน |
| กรองแล้วไม่เจอ | filter = ปั่น | "ไม่มีออร์เดอร์ที่ตรงกับตัวกรอง" | ผ่าน |
| ส่งค่าผิดตรงถึง API | `temperature: "warm"` ด้วย curl | 422 `errors.temperature` | ผ่าน |
