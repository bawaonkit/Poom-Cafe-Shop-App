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

ภาพหลักฐาน: [mobile](screenshots/lab01-04-mobile.png) · [desktop](screenshots/lab01-04-desktop.png)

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

### Snapshot experiment (§5.6)

เริ่มจาก `count = 0` ทุกรอบ กดปุ่มหนึ่งครั้ง

| โค้ดใน handler เดียว | ทำนาย | ผลจริง | เหตุผล |
|---|---|---|---|
| `setCount(count + 1)` สองครั้ง | 1 | 1 | ทั้งสองบรรทัดอ่าน snapshot `count = 0` เดียวกัน จึงขอ "ให้เป็น 1" สองครั้ง |
| `setCount(c => c + 1)` สองครั้ง | 2 | 2 | updater ต่อคิวกัน: 0 → 1 → 2 แต่ละตัวรับค่าที่รออัปเดตจากตัวก่อน |

เทียบร้านกาแฟ: แบบแรกเหมือนพนักงานสองคนดูกระดานเดียวกันที่เขียนว่า "0 แก้ว" แล้วต่างคนต่างเขียนทับว่า "1 แก้ว" แบบที่สองเหมือนส่งใบต่อกันว่า "บวกเพิ่มอีก 1 จากที่เห็นล่าสุด"

### Key experiment (§5.8)

| key | ขั้นตอน | ผล |
|---|---|---|
| `drink.id` | เปิดรายละเอียดอเมริกาโน่ แล้วกด "เรียงกลับด้าน" | รายละเอียดยังเปิดอยู่ที่อเมริกาโน่ซึ่งย้ายไปท้ายรายการ |
| index (ทดลองชั่วคราว) | ทำเหมือนเดิม | การ์ดใบแรก (ตอนนี้เป็นชาไทย) เปิดแทน เพราะ React จำ state ไว้กับตำแหน่ง 0 ไม่ใช่กับเครื่องดื่ม |

```text
ก่อน reverse:  [id 1 อเมริกาโน่ (open)] [2] [3] [4] [5]
หลัง reverse:  [5] [4] [3] [2] [id 1 อเมริกาโน่ (open)]   ← key = id
หลัง reverse:  [5 ชาไทย (open!)] [4] [3] [2] [1]           ← key = index
```

ปัญหานี้มากกว่า warning ใน console เพราะผู้ใช้เห็นข้อมูลผิดแก้ว ถ้าเป็นช่องกรอกจำนวนแก้ว ตัวเลขจะไปอยู่ผิดเมนู

### Knowledge map (§5.4–5.8)

```text
Vite ──สร้าง──> React app ──ประกอบจาก──> component (§5.4)
component ──เขียนด้วย──> JSX / TSX (TSX = JSX + type)       ตัวอย่าง: DrinkCard.tsx
component ──รับ──> props (อ่านอย่างเดียว, §5.5)             ตัวอย่าง: <DrinkCard drink={drink} />
component ──เป็นเจ้าของ──> state (§5.6)                     ตัวอย่าง: const [query, setQuery] = useState('')
event ──เรียก──> setter ──ทำให้──> render ใหม่ (§5.6)       ตัวอย่าง: onChange={e => onQueryChange(e.target.value)}
state + props ──คำนวณเป็น──> derived data (§5.7)            ตัวอย่าง: visibleDrinks = drinks.filter(...)
array ──map เป็น──> list ──ต้องมี──> stable key (§5.8)      ตัวอย่าง: key={drink.id}
```

ตอบด้วยแผนที่: พิมพ์ "latte" → event `onChange` → `setQuery` ของ MenuPage → render ใหม่ → derived `visibleDrinks` เหลือ 2 → `DrinkList` map ด้วย `key={drink.id}`

`npm run build` ผ่าน (TypeScript ไม่มี error)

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

ภาพก่อน: [lab08-before.png](screenshots/lab08-before.png) (ยังไม่มีแบบร้อน/เย็น/ปั่น) · ภาพหลัง: [lab08-orders.png](screenshots/lab08-orders.png) (มี badge และตัวกรอง)

- field ใหม่อยู่ใน type `Order` และ `NewOrder` (`coffee-shop-react/src/types.ts`)
- validation อยู่ใน `validateOrder()` ของ `OrderForm.tsx` และ `validateOrder()` ใน `05-api-async-crud/server.mjs`
- filter อยู่ใน `OrderPage.tsx` เป็น derived data `visibleOrders`

| Case | Input | Expected | ผลจริง |
|---|---|---|---|
| ไม่เลือกแบบ | Poom, ลาเต้, ไม่เลือก | error "กรุณาเลือกแบบ ร้อน/เย็น/ปั่น" | ผ่าน |
| ข้อมูลถูกต้อง | Poom ลาเต้ เย็น / Mint อเมริกาโน่ ร้อน | badge "เย็น", "ร้อน" | ผ่าน |
| กรองแล้วไม่เจอ | filter = ปั่น | "ไม่มีออร์เดอร์ที่ตรงกับตัวกรอง" | ผ่าน |
| ส่งค่าผิดตรงถึง API | `temperature: "warm"` ด้วย curl | 422 `errors.temperature` | ผ่าน |

## Lab 09 — ตารางคำขอ (Express API, port 3001)

ภาพหน้า React ที่ต่อ API: [lab09-react.png](screenshots/lab09-react.png)

| # | Method + path / input | คาดว่า | Status จริง | หลักฐาน |
|---|---|---|---|---|
| 1 | `GET /health` | 200 | 200 | `{"status":"ok","service":"poom-cafe-api"}` + `X-Request-Id` |
| 2 | `GET /not-there` | 404 problem JSON | 404 | `Endpoint not found` |
| 3 | `GET /api/menu?limit=1&offset=1` | 200, 1 รายการ | 200 | `data[0].name = "Latte"` |
| 4 | `GET /api/menu?limit=0` | 422 | 422 | `errors.limit` |
| 5 | `GET /api/menu?limit=1.5` | 422 | 422 | `errors.limit` |
| 6 | `GET /api/menu?offset=-1` | 422 | 422 | `errors.offset` |
| 7 | `GET /api/menu/1` | 200 | 200 | Americano |
| 8 | `GET /api/menu/abc` | 422 | 422 | `errors.id` |
| 9 | `GET /api/menu/999` | 404 | 404 | `Menu item not found` |
| 10 | `POST /api/menu` Caramel Macchiato | 201 + Location | 201 | `Location: /api/menu/6` |
| 11 | ส่ง #10 ซ้ำ (ตัวพิมพ์เล็ก) | 409 | 409 | `Menu item already exists` |
| 12 | `POST /api/menu` `{"name":"x",...,"isAdmin":true}` | 422 หลายฟิลด์ | 422 | errors: isAdmin, name, nameTh, description, category, price |
| 13 | `POST /api/menu` body `{` | 400 | 400 | `Invalid JSON` |
| 14 | `POST /api/menu` body `[1,2]` | 422 | 422 | `errors.body` |
| 15 | `POST /api/orders` → `PATCH` → `DELETE` | 201 / 200 / 204 | 201 / 200 / 204 | Network panel จากหน้า React |
| 16 | `DELETE` ออร์เดอร์เดิมซ้ำ | 404 | 404 | `Order not found` |

Request ID จากข้อผิดพลาดหนึ่งกรณี (#11): `ebe26ae8-8269-4cb2-82b7-a7526591d7e5` ตรงกันทั้ง header `X-Request-Id` และ `requestId` ใน body

Log ใน terminal (ไม่มี body):

```text
POST /api/menu 201 11.9ms
POST /api/menu 409 1.1ms
POST /api/menu 422 0.8ms
POST /api/menu 400 2.2ms
```

คำตอบ oral defense:

- ID ผิดรูป (`abc`) = client ส่งข้อมูลผิดรูปแบบ → 422; ID ถูกรูปแต่ไม่มี (`999`) = ไม่พบทรัพยากร → 404; ส่วน `/not-there` คือไม่มี route เลย
- กฎธุรกิจ: ชื่อเมนูซ้ำ (409); การตรวจรูปแบบ: ความยาวชื่อ, หมวด, ราคาเป็นจำนวนเต็ม (422)
- ถ้าเปลี่ยน store เป็น PostgreSQL: path, method, status code และรูป `{data}` / problem JSON ควรคงเดิม เพื่อให้ React ไม่ต้องแก้

## Lab 10 — MongoDB (10-mongodb-coffee-api, port 3001)

คัดลอกแนวคิดจาก Lab 09 แล้วเปลี่ยนที่เก็บจาก array เป็น MongoDB ผ่าน Mongoose (`MenuItem`, `Order`) ทดสอบกับ MongoDB ใน Docker (`npm run db:up`); ถ้าใช้ Atlas แค่เปลี่ยน `MONGODB_URI` ใน `.env`

อ่าน ER ร้านหนังสือแล้วเอามาใช้กับร้านกาแฟ:

| ข้อมูล | เลือก | เหตุผล |
|---|---|---|
| `orders.menuId` | reference (ObjectId ของเมนู) | เมนูใช้ร่วมกันหลายออร์เดอร์ |
| `orders.unitPrice` | คัดลอกราคาตอนสั่งเก็บไว้ | เหมือน ORDER_ITEM ใน ER: ร้านขึ้นราคาลาเต้ 55 → 60 ออร์เดอร์เก่าต้องยังเป็น 55 (Lab 09 คำนวณจากราคาปัจจุบัน จึงผิดหลักนี้ แก้แล้ว) |
| `menuitems.nameKey` | unique index | ชื่อซ้ำ (ไม่สนตัวพิมพ์) → MongoDB ปฏิเสธ → 409 |

- `npm run db:check` → `Database ping: OK`
- `npm run seed` สองรอบ → `Menu items: 5` ทั้งสองรอบ (upsert ไม่เพิ่มซ้ำ)
- `npm test` → pass 7/7 (store ปลอม ไม่ต้องมี DB) · `npm run test:integration` → pass 1/1 (DB จริง ฐานชั่วคราว)

| # | คำขอ | คาดว่า | ได้จริง | หลักฐาน |
|---|---|---|---|---|
| 1 | `GET /health` | 200 | 200 | `poom-cafe-api` |
| 2 | `GET /api/menu?limit=1&offset=1` | 200 | 200 | Latte, `pagination.total` |
| 3 | `GET /api/menu?limit=0` | 422 | 422 | `errors.limit` |
| 4 | `GET /api/menu/<ObjectId ลาเต้>` | 200 | 200 | Latte |
| 5 | `GET /api/menu/1` | 422 | 422 | id ต้องเป็น ObjectId 24 ตัว (Lab 09 ใช้ 1 ได้ แต่ตอนนี้ผิดรูป) |
| 6 | `GET /api/menu/000000000000000000000999` | 404 | 404 | `Menu item not found` |
| 7 | `POST /api/menu` Caramel Macchiato | 201 + Location | 201 | `Location: /api/menu/<ObjectId>` |
| 8 | POST ชื่อเดิมตัวพิมพ์เล็ก | 409 | 409 | unique index `nameKey` |
| 9 | POST `{"name":"x","isAdmin":true}` | 422 | 422 | `errors.isAdmin` ฯลฯ |
| 10 | POST body `{` | 400 | 400 | `Invalid JSON` |
| 11 | `POST /api/orders` ลาเต้ 2 แก้ว | 201 | 201 | `unitPrice: 55` |
| 12 | POST ออร์เดอร์ข้อมูลผิด 4 ช่อง | 422 | 422 | errors 4 ช่อง |
| 13 | `PATCH` quantity 3 | 200 | 200 | quantity 3 |
| 14 | **ปิด API แล้วเปิดใหม่** → `GET /api/orders` | ยังอยู่ | ยังอยู่ | ออร์เดอร์เดิม quantity 3 |
| 15 | `DELETE` | 204 | 204 | ไม่มี body |
| 16 | `DELETE` ซ้ำ | 404 | 404 | `Order not found` |
| 17 | `GET /nope` | 404 | 404 | `Endpoint not found` |

React: เปลี่ยน `id` / `menuId` จาก `number` เป็น `string` (ObjectId) และคิดยอดจาก `order.unitPrice` สั่ง Mint ลาเต้ร้อน 2 แก้วจากฟอร์ม → "รวม 110 บาท" และเห็นใน `GET /api/orders` ([ภาพ](screenshots/lab10-react-mongodb.png)); `npm run build` ผ่าน

สิ่งที่คงเดิมจาก Lab 09: path, method, status code, รูป `{data}` และ problem JSON + `X-Request-Id` หน้า React จึงแก้แค่ type ของ id

## Lab 11 — Security checklist

เลือกแนวทาง **B: ยังไม่มี auth** เพราะ Poom Café เป็นแอปฝึก รันบน `127.0.0.1` ข้อมูลมีแค่เมนูกับชื่อเล่นลูกค้าในออร์เดอร์ ไม่มีรหัสผ่าน ไม่มีการจ่ายเงิน การทำ login ตอนนี้ต้องเก็บรหัสผ่านซึ่งเสี่ยงกว่าประโยชน์ที่ได้

ความเสี่ยงที่ยอมรับไว้: ใครเรียก API ได้ก็เพิ่มเมนู แก้หรือลบออร์เดอร์ได้ ถ้าจะเปิดร้านจริงต้องทำก่อนอย่างแรกคือ ให้ `POST /api/menu` และ `PATCH/DELETE /api/orders` ใช้ได้เฉพาะพนักงานที่ login แล้ว (ลูกค้าแค่ดูเมนูและสั่ง)

| ข้อ | สถานะ | หลักฐาน |
|---|---|---|
| ไม่มี `.env` ใน Git | ✅ | `git log --all --name-only` ไม่พบ `.env`; `.gitignore` ที่ราก repo มี `.env` และ `.env.*` |
| มี `.env.example` | ✅ | `10-mongodb-coffee-api/.env.example` (placeholder `DB_USER:ENCODED_PASSWORD@YOUR_HOST`), `coffee-shop-react/.env.example` (`VITE_API_BASE_URL` ไม่ใช่ความลับ) |
| ไม่ log password/token | ✅ | API log แค่ `method path status ms` ไม่ log body; `db.js` ไม่พิมพ์ `error.message` ของ driver เพราะอาจมี URI |
| error ไม่ส่ง stack trace | ✅ | 500 ตอบแค่ `Internal server error` + requestId; test `500 hides internal error details` ยืนยันว่าไม่มีคำว่า `secret` / `private-host` |
| validate input ทุก POST/PATCH | ✅ | ปฏิเสธ field แปลก (`isAdmin`, `nameKey`, `unitPrice`) → 422; ส่ง `{"$ne": ""}` แทนชื่อ → 422 (กัน NoSQL injection เพราะไม่ส่ง `req.body` ตรงเข้า MongoDB) |
| client ตั้งราคาเองไม่ได้ | ✅ | `unitPrice` มาจากเมนูใน DB เท่านั้น PATCH ส่ง `unitPrice` มา → 422 |
| ขนาด body | ✅ | `express.json({ limit: '100kb' })` เกิน → 413 |
| CORS จำกัดตาม environment | ✅ | API ไม่ส่ง header CORS browser จึงยอมเฉพาะ origin เดียวกัน; dev ใช้ Vite proxy, deploy ใช้ nginx proxy (Lab 13) |
| seed ไม่มีข้อมูลจริงของผู้ใช้ | ✅ | seed มีแค่เมนู 5 รายการ ไม่มีลูกค้า |

ร่างคำตอบ oral defense:

- Authentication = พิสูจน์ว่าเป็นใคร (login) · Authorization = คนนั้นทำอะไรได้ (ลูกค้าสั่งได้ แต่ลบออร์เดอร์คนอื่นไม่ได้)
- API key ไม่ควรอยู่ frontend: ทุกอย่างใน bundle ของ Vite (รวม `VITE_*`) เปิดดูได้ใน DevTools
- ถ้า commit `.env` ไปแล้ว: เปลี่ยนรหัสใน Atlas ทันทีก่อน แล้วค่อยลบไฟล์ เพราะยังอยู่ในประวัติ commit
- คำอธิบายเมนูเขียนเอง ไม่คัดลอกจากเว็บร้านอื่น (ลิขสิทธิ์)

## Lab 12 — Scripts, smoke test, Git workflow และ CI

npm scripts ที่ราก repo (ใช้ `--prefix` เพราะแต่ละโฟลเดอร์มี `package-lock.json` ของตัวเอง):

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run install:all` | `npm ci` ใน API Lab 10, React และ API Lab 09 |
| `npm run dev` | เปิด API (3001) และ React (5173) พร้อมกันด้วย `concurrently` |
| `npm run build` | build React (`tsc -b && vite build`) |
| `npm test` | unit test ของ Lab 10 (7) และ Lab 09 (6) |
| `npm run seed` | ใส่เมนู 5 รายการ |
| `npm run smoke` | smoke test ด้านล่าง |

Smoke test (`scripts/smoke-test.js`) เปิด API จริงที่ port 3101 แล้วตรวจ 5 ข้อ:

```text
PASS  backend start + GET /health
PASS  GET /api/menu  (status 200, 5 drinks)
PASS  invalid POST (broken JSON) -> 400  (status 400)
PASS  invalid POST (bad fields) -> 422  (status 422)
PASS  frontend build  (exit 0)

All 5 smoke checks passed
```

ทดลองให้พัง: `npm run db:stop` แล้วรัน smoke → `FAIL backend start + GET /health (API did not start: check MongoDB is running and 10-mongodb-coffee-api/.env)` exit code 1

Smoke test ต่างจาก unit test: unit test ลองทีละชิ้นด้วย store ปลอม (ไม่ต้องมี DB, เร็ว) ส่วน smoke test เปิดของจริงทั้งก้อน ดูแค่ว่า "ร้านเปิดได้ และงานพื้นฐานไม่พัง"

CI (`.github/workflows/ci.yml`): ทุก push/PR GitHub Actions เปิด MongoDB ชั่วคราว แล้วรัน unit test, integration test, seed และ smoke ถ้าพัง PR ขึ้นกากบาทแดงก่อน merge

Git workflow `issue -> branch -> commit -> pull request -> review -> merge`: repo นี้เคยใช้แล้วใน PR #1 (`add-coffee-shop-app`) ร่าง issue/PR ของ Lab 12 อยู่ใน [github-issue-pr.md](github-issue-pr.md)

Commit message: ขึ้นต้นด้วย Lab ที่ทำ และแยก commit ทีละ Lab (`git log --oneline`) ไม่ใช่ "fix" เฉย ๆ ที่อ่านแล้วไม่รู้ว่าแก้อะไร

## Lab 13 — Docker Compose และ deployment rehearsal

ไฟล์: `infra/docker-compose.yml` (db + api + web), `infra/DEPLOYMENT.md`, `infra/rollback.md`, `.env.example`, `10-mongodb-coffee-api/Dockerfile`, `coffee-shop-react/Dockerfile` + `nginx.conf`

| ตรวจ | ผล |
|---|---|
| `up -d --build --wait` | db / api / web healthy |
| `curl :8080/health` | 200 (ผ่าน nginx → api) |
| seed ในกล่อง api | `Menu items: 5` |
| สั่งออร์เดอร์ผ่าน `:8080/api/orders` | 201 และเห็นบนหน้าเว็บ ([ภาพ](screenshots/lab13-docker-web.png)) |
| `down` แล้ว `up` ใหม่ | ออร์เดอร์ยังอยู่ (volume `poom_cafe_data`) |
| secret ใน Git / image | ไม่มี: `.env` อยู่ใน `.gitignore` และ `.dockerignore` |

จุดที่ต้องคิด: Express ฟังที่ `127.0.0.1` ซึ่งในกล่องหมายถึงกล่องตัวเอง กล่อง web จึงเรียกไม่ถึง → ใช้ env `HOST=0.0.0.0` เฉพาะใน compose (บนเครื่องยังเป็น `127.0.0.1`) และในกล่องเรียก DB ด้วยชื่อ service `db` ไม่ใช่ `127.0.0.1`

Container แก้ "เครื่องฉันรันได้": ทุกเครื่องได้ Node 22, MongoDB 7, nginx และ dependency รุ่นเดียวกัน ใช้คำสั่งเดียวเปิดทั้งร้าน

## Lab 14 — Learning Journey Dataset

| ข้อกำหนด | มี |
|---|---|
| entries ≥ 8 | 16 (LJ-001 ถึง LJ-016) |
| bad/improved prompt ≥ 5 คู่ | 6 คู่ใน LJ (011–016) + 6 คู่ใน [PromptPlaybook.md](PromptPlaybook.md) |
| reasoning trace ≥ 5 | ไฟล์นี้มีทุก Lab 01–15 |
| rejected AI suggestion ≥ 1 | LJ-015 |
| sample JSONL | `data/learning-journey.sample.jsonl` สร้างด้วย `python3 scripts/lj-to-jsonl.py docs/LearningJourneyDataset.md data/learning-journey.sample.jsonl` (16 แถว อ่านเป็น JSON ได้ทุกแถว) |

ตรวจ RAG-ready: ไม่มี secret ไม่มีข้อมูลส่วนตัว (มีแค่ชื่อเล่นในตัวอย่าง) ทุก entry มี Verification

Entry ที่ยังไม่ควร RAG-ready เต็มที่: LJ-001 เพราะ Verification แค่ "เปิด index.html และ git status" ไม่มีผลที่วัดได้ คนอื่นเอาไปใช้ซ้ำยาก

Verification ต่างจาก Outcome: outcome = "ทำเสร็จแล้ว" ส่วน verification = "พิสูจน์อย่างไรว่าใช้ได้" เช่น LJ-012 บอกว่าปิด DB แล้ว smoke ขึ้น FAIL จริง

## Lab 15 — Performance, resource use และ final polish

วัดด้วย `curl -w "%{size_download} %{time_total}"` กับ MongoDB ใน Docker และ `npm run build`

| สิ่งที่ตรวจ | วัดได้ | ตัดสิน |
|---|---|---|
| `GET /api/menu?limit=20` | 1,392 B, < 30 ms | พอดี: เมนูมีไม่กี่รายการ และ API จำกัด `limit ≤ 100` |
| `GET /api/orders` เมื่อมี 121 ออร์เดอร์ | **เดิมส่งทั้งหมด ~28 KB** (121 × ~234 B) และจะโตไม่หยุด | แก้: ส่งล่าสุด 50 รายการเป็นค่าเริ่มต้น → 11,730 B (ลด ~59%) |
| field ที่ส่งออก | `toApiMenuItem` / `toApiOrder` ไม่ส่ง `_id`, `__v`, `nameKey` | ผ่าน |
| JS bundle | 233 KB (gzip 73 KB) + CSS 3 KB | ส่วนใหญ่คือ React ไม่มีรูปใหญ่ |
| asset ที่ไม่ได้ใช้ | `public/icons.svg` (5 KB) เหลือจาก template ของ Vite ไม่มีไฟล์ไหนเรียกใช้ | ลบได้ (ยังไม่ลบ ให้ Poom ตัดสินใจ) |
| เรียก API ซ้ำ | เมนูโหลดครั้งเดียวใน `App`, ออร์เดอร์ครั้งเดียวใน `OrderPage`; เพิ่ม/แก้/ลบแล้วอัปเดต state จากคำตอบ ไม่โหลดใหม่ทั้งหมด | ผ่าน |
| loading / error / empty | มีครบตั้งแต่ Lab 07 (`กำลังโหลด…`, ข้อความ error, `ยังไม่มีออร์เดอร์`, empty ของตัวกรอง) | ผ่าน |
| responsive / accessibility | grid 1 → 2 → 3 คอลัมน์, label ครบ, `aria-invalid`, `role="status"` | ผ่าน |

Resource note:

```text
Workflow: เปิดหน้าสั่งเครื่องดื่มหลังร้านเปิดมานาน (121 ออร์เดอร์)
Observed: GET /api/orders ส่งทุกออร์เดอร์ ~28 KB และจะใหญ่ขึ้นทุกแก้วที่ขาย
Decision: เพิ่ม limit/offset ให้ /api/orders (ค่าเริ่มต้น 50 ล่าสุด, สูงสุด 100) พร้อม pagination.total
Verification: 121 ออร์เดอร์ → ได้ 50 รายการ 11,730 B, total 121; ?limit=101 → 422; unit test 8/8, integration test ผ่าน; หน้าเว็บยังแสดงออร์เดอร์ได้
Lesson: list ที่โตตามเวลา (ออร์เดอร์, log) ต้องมี limit ตั้งแต่แรก
```

Sustainability ในเว็บเล็ก ๆ: ส่งข้อมูลเท่าที่หน้าจอใช้, รีเฟรชออร์เดอร์ทุก 15 วินาทีเฉพาะตอนแท็บเปิดอยู่ (ไม่ poll ตอนซ่อนแท็บ), ไม่ใส่รูปใหญ่ ทำให้ใช้ bandwidth/CPU น้อยทั้งฝั่ง server และมือถือลูกค้า

Final polish checklist:

```text
[x] README ตรงกับวิธีรันจริง (ทดลองบน clone ใหม่แล้ว)
[x] screenshots พร้อม (docs/screenshots/)
[x] API contract update แล้ว (ตาราง Lab 10 + README ของ 10-mongodb-coffee-api)
[x] DataDictionary update แล้ว (docs/DataDictionary.md)
[x] ไม่มี .env หรือ secret
[x] build ผ่าน
[x] smoke test ผ่าน 5/5
[x] demo script พร้อม (docs/Outline.md)
```

## หลัง Lab 16: ทำให้ใช้งานในร้านได้จริง

```text
Problem: ลูกค้าเปิดเว็บแล้วกดลบออร์เดอร์คนอื่นหรือเพิ่มเมนูได้ และไม่รู้ว่ากาแฟเสร็จหรือยัง
Decision:
  1. ออร์เดอร์มี status: pending -> preparing -> ready -> picked_up (ค่าเริ่มต้น pending)
  2. งานของพนักงาน (เพิ่มเมนู, แก้/ลบ/เปลี่ยนสถานะออร์เดอร์) ต้องส่ง X-Staff-Pin ตรงกับ STAFF_PIN
     - เทียบ PIN ด้วย timingSafeEqual บน sha256 (ไม่รั่วเวลาเทียบ), ค่า change-me ใช้ไม่ได้
     - PIN อยู่ใน .env เท่านั้น ฝั่งเว็บเก็บใน sessionStorage (ปิดแท็บ = ออกจากโหมดพนักงาน)
  3. React ซ่อนปุ่มของพนักงานจากลูกค้า แต่ตัวที่กันจริงคือ API (ซ่อนปุ่มอย่างเดียวไม่ปลอดภัย)
  4. npm run shop = เช็ก .env + Docker -> compose up -> seed เมนู -> บอก URL
Verification:
  - unit test 10/10 (ใหม่: 401 ไม่มี/ผิด PIN, เปลี่ยนสถานะ, status ผิด 422, change-me ใช้ไม่ได้), integration 1/1, smoke 5/5
  - ผ่าน nginx :8080: PATCH ไม่มี PIN -> 401, มี PIN -> 200 status ready, DELETE -> 204
  - browser: ลูกค้าไม่เห็นปุ่มลบ/เพิ่มเมนู, PIN ผิดขึ้น "PIN ไม่ถูกต้อง", PIN ถูกเลื่อนสถานะได้ (docs/screenshots/staff-mode.png)
  - npm run shop: ไม่มี .env หรือ PIN = change-me -> หยุดพร้อมบอกวิธีแก้
Lesson: ซ่อนปุ่มคือ UX ส่วนกันคนคือหน้าที่ของ server
```

