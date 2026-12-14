# Learning Journey Dataset

## LJ-001: เริ่มต้น repo

- Week: 1
- Topic: git, web foundation
- Problem: ยังไม่เห็นภาพว่าเว็บแอปมีชั้นอะไรบ้าง
- Evidence: วาด flow ผู้ใช้ -> browser -> request -> server/API -> database -> response ได้
- Verification: เปิด index.html และใช้ `git status` ตรวจ repo
- Lesson: เริ่ม project จากโครงสร้างและ repo hygiene ก่อน (.gitignore กัน `node_modules/` และ `.env`)
- Tags: git, web-basics, repo-hygiene
- RAG ready: true

## LJ-002: Semantic HTML ของหน้าเมนู

- Week: 2
- Topic: semantic HTML
- Problem: ไม่แน่ใจว่าเมนูแต่ละรายการควรใช้ tag อะไร
- Evidence: เครื่องดื่มแต่ละแก้วเป็น content block ที่แยกอ่านได้ (ชื่อ หมวด ราคา คำอธิบาย)
- Decision: ใช้ `section` แบ่งส่วนใหญ่ของหน้า (เมนู / สั่ง / เกี่ยวกับร้าน), ใช้ `article` สำหรับเครื่องดื่มแต่ละรายการ, ใช้ `label for` คู่กับทุก input เพื่อให้ screen reader อ่านชื่อช่องได้, ใช้ `table` กับเวลาเปิดร้านเพราะเป็นข้อมูลตาราง
- Verification: DevTools > Elements เห็น `article` อยู่ใต้ `section#menu`, ลิงก์ใน `nav` กระโดดไป section ถูก, heading เรียง h1 -> h2 -> h3
- Lesson: HTML เริ่มจากความหมายของเนื้อหา ไม่ใช่หน้าตา
- Tags: html, semantic, accessibility
- RAG ready: true

## LJ-003: Responsive menu ด้วย CSS grid

- Week: 3
- Topic: CSS, responsive, accessibility
- Problem: การ์ดเมนูเบียดกันและอ่านยากบนมือถือ
- Evidence: DevTools ที่ 360px การ์ดต้องเรียงแนวตั้งจึงจะอ่านได้
- Options: flex, grid, หรือ stack แนวตั้ง
- Decision: ใช้ CSS grid แบบ mobile-first เริ่ม 1 คอลัมน์ แล้วเพิ่มเป็น 2 คอลัมน์ที่ 720px และ 4 คอลัมน์ที่ 1024px, เพิ่ม `:focus-visible` สีเหลืองให้คนใช้ keyboard เห็นตำแหน่ง
- Verification: ทดสอบที่ 360px, 768px, 1024px การ์ดไม่ล้นจอ ฟอร์มกรอกได้ ปุ่มกดง่าย
- Lesson: mobile-first ทำให้ layout ปลอดภัยกว่าเริ่มจาก desktop
- Tags: css, grid, responsive, focus-visible
- RAG ready: true

## LJ-004: Validate ฟอร์มสั่งเครื่องดื่มด้วย JavaScript

- Week: 4
- Topic: JavaScript, DOM, events, validation
- Problem: กดสั่งแล้วหน้า reload และรับข้อมูลว่างได้
- Evidence: กด submit แล้ว URL มี query string และข้อมูลหาย
- Decision: ใช้ `event.preventDefault()`, อ่านค่าด้วย `FormData`, `trim()` ก่อนตรวจ, แสดง error ใน `role="alert"`, เก็บออร์เดอร์ใน array แล้ว render ใหม่ด้วย `textContent`
- Verification: test case 6 กรณีใน ReasoningTrace ผ่านทั้งหมด
- Lesson: array `orders` อยู่ในหน่วยความจำของหน้า refresh แล้วหาย และ frontend validation อย่างเดียวไม่พอสำหรับระบบจริง ต้องตรวจซ้ำที่ server
- Tags: javascript, dom, form-validation
- RAG ready: true

## LJ-005: Async, Promise และ CRUD ออร์เดอร์

- Week: 5
- Topic: async JavaScript, fetch, HTTP, JSON CRUD
- Problem: ไม่เข้าใจว่าทำไม `404` ไม่เข้า `.catch()` และทำไม `setTimeout(..., 0)` มาทีหลัง Promise
- Evidence: async trace ได้ลำดับ 1 → 2 → 3 → 4 → 5 → 6 (sync ก่อน, microtask ก่อน timer task); `fetch('/api/nope')` ได้ status 404 แต่ Promise ยัง fulfilled
- Decision: ทำ `requestJson()` กลางที่ตรวจ `response.ok` ทุกครั้งและ throw Error พร้อม status/body; อ่าน body ด้วย `text()` ก่อนเพื่อรองรับ `204 No Content`
- Verification: curl ได้ 200 / 201 + Location / 200 / 204 / 404 (ลบซ้ำ) / 422 / 400 ครบ และหน้าเว็บมี loading, success, empty, error
- Lesson: network failure กับ HTTP error ต่างกัน ต้องแยกให้ผู้ใช้เห็นข้อความที่ถูก
- Tags: promise, fetch, crud, http-status
- RAG ready: true

## LJ-006: React components ของเมนูร้านกาแฟ

- Week: 6
- Topic: React, TSX, props, state, derived data, keys
- Problem: เมนูหลายรายการเขียน HTML ซ้ำ ๆ และค้นหาไม่ได้
- Evidence: ทุกการ์ดมีโครงเดียวกัน ต่างกันแค่ข้อมูล
- Decision: สร้าง `DrinkCard` รับ props `drink`, `DrinkList` ใช้ `map` + `key={drink.id}` และ empty state, `MenuPage` เป็นเจ้าของ `query` แล้วส่งให้ `DrinkFilters` (ค่า + callback) และคำนวณ `visibleDrinks` แบบ derived data
- Verification: ตารางค้นหาใน ReasoningTrace ผ่าน, เปิดรายละเอียดเมนูแรกแล้วกด "เรียงกลับด้าน" สถานะเปิดยังติดกับอเมริกาโน่, `npm run build` ผ่าน
- Lesson: props คือใบออร์เดอร์จาก parent, state คือสมุดของ component; ข้อมูลที่คำนวณได้ไม่ต้องเก็บเป็น state
- Tags: react, props, state, derived-data, keys
- RAG ready: true

## LJ-007: React form + service layer สำหรับออร์เดอร์

- Week: 7
- Topic: controlled form, useEffect, cleanup, API service layer
- Problem: ถ้าเขียน `fetch` ใน component ตรง ๆ ทุกที่ จะเปลี่ยน backend ยากและ error handling ซ้ำซ้อน
- Evidence: Lab 05 ต้องเขียน `requestJson()` กลางเพื่อจัดการ `response.ok` และ `204`
- Decision: ย้ายการเรียก API ไป `src/services/orderApi.ts` (getOrders/createOrder/updateOrder/deleteOrder + `ApiError`), ให้ `OrderForm` เป็น controlled form ที่ validate ก่อนส่ง, `OrderPage` โหลดข้อมูลใน `useEffect` พร้อม `AbortController` cleanup, อัปเดต state หลัง API สำเร็จเท่านั้น
- Verification: Network ได้ GET 200, POST 201, PATCH 200, DELETE 204; ปิด API server แล้วหน้าเว็บแสดง error; ส่ง error แล้วค่าที่กรอกยังอยู่
- Lesson: ไม่ hard-code URL ใน component; ใช้ `VITE_API_BASE_URL` ซึ่งไม่ใช่ secret
- Tags: react, forms, useEffect, service-layer
- RAG ready: true

## LJ-008: ฝึกโจทย์กลางภาค — field ใหม่ `temperature`

- Week: 8
- Topic: type, validation, badge, filter + empty state
- Problem: ออร์เดอร์ไม่บอกว่าเครื่องดื่มเป็นร้อน เย็น หรือปั่น
- Decision: เพิ่ม `temperature: 'hot' | 'iced' | 'frappe'` ใน type `Order`, validate ทั้ง `OrderForm` (frontend) และ `validateOrder` ใน server, แสดง badge สีตามแบบใน `OrderList`, เพิ่มตัวกรองตามแบบพร้อม empty state
- Verification: test case 3 กรณีใน ReasoningTrace ผ่าน
- Lesson: field ใหม่ต้องแก้ครบทุกชั้น: type → form → validation (สองฝั่ง) → แสดงผล
- Tags: midterm-practice, typescript, validation
- RAG ready: true

## LJ-009: Express API ของเมนูและออร์เดอร์

- Week: 9
- Topic: Express, routing, middleware, validation, status codes
- Problem: เมนูยังอยู่ในไฟล์ฝั่ง frontend เพิ่มเมนูใหม่ไม่ได้ และไม่มีใครตรวจข้อมูลฝั่ง server
- Evidence: Lab 07 ทำ service layer ไว้แล้ว แต่ข้อมูลเมนูยัง hard-code ใน `drinks.ts`
- Decision: สร้าง `09-express-coffee-api` มี middleware request ID + log, `GET /api/menu` ตรวจ `limit/offset`, `GET /api/menu/:id` แยก 422 กับ 404, `POST /api/menu` ตรวจฟิลด์ ปฏิเสธฟิลด์แปลก (เช่น `isAdmin`) และชื่อซ้ำ 409, error handler แยก 400 JSON พังกับ 500; ย้ายออร์เดอร์มาไว้ที่ `/api/orders` ตามตัวอย่างหนังสือบทที่ 8; React โหลดเมนูจาก API และอ่าน `body.data`; เปลี่ยน `Drink.id` เป็น number ให้ตรงกับ API
- Verification: ตารางคำขอ 16 กรณีใน ReasoningTrace, `npm test` ผ่าน 6/6, หน้า React เพิ่มเมนูแล้วสั่งเมนูใหม่ได้
- Lesson: backend ต้องตรวจซ้ำแม้ frontend ตรวจแล้ว เพราะ request มาจาก curl ได้; ชื่อซ้ำเป็นกฎธุรกิจที่ตรวจได้ที่ server เท่านั้น
- Tags: express, rest-api, validation, problem-json
- RAG ready: true

## LJ-010: เก็บเมนูและออร์เดอร์ลง MongoDB

- Week: 10
- Topic: MongoDB, Mongoose, ObjectId, seed, reference vs embed
- Problem: Lab 09 เก็บใน array ปิด server แล้วออร์เดอร์หาย และยอดเงินคิดจากราคาเมนูปัจจุบัน
- Evidence: ER ร้านหนังสือแยก ORDER_ITEM ที่เก็บราคาตอนซื้อ; demo ของ Mali ยอด 32 บาททั้งที่ราคาปัจจุบันขึ้นแล้ว
- Decision: สร้าง `10-mongodb-coffee-api` แยกจาก 09, ใช้ `MenuItem` + `Order` (เก็บ `unitPrice` ตอนสั่ง), unique index กันชื่อเมนูซ้ำ, store layer แยกจาก routes เพื่อให้ test ใส่ store ปลอมได้
- Verification: ตาราง 17 คำขอ, ปิดเปิด API แล้วออร์เดอร์ยังอยู่, unit test 7/7, integration test ยืนยันว่าขึ้นราคาแล้วยอดเก่าไม่เปลี่ยน
- Lesson: id เปลี่ยนจากเลขเป็น ObjectId แต่ HTTP contract เดิมทำให้ React แก้น้อยมาก
- Tags: mongodb, persistence, er, data-model
- RAG ready: true


## LJ-011: Security แบบยังไม่ทำ login

- Week: 11
- Topic: security checklist, secrets, NoSQL injection
- Problem: ต้องเลือกว่าจะทำ login ให้ร้านหรือไม่
- Bad prompt: ทำ login ให้หน่อย
- Improved prompt: Poom Café รันบน 127.0.0.1 เก็บแค่เมนูกับชื่อเล่นลูกค้า ช่วยไล่ security checklist ของ Lab 11 ทีละข้อพร้อมชี้บรรทัดโค้ดที่เป็นหลักฐาน แล้วบอกว่าถ้าไม่ทำ login จะเสี่ยงอะไร
- Reasoning:
  - Evidence: ไม่มีรหัสผ่าน ไม่มีการจ่ายเงิน; `git log --all` ไม่พบ `.env`; test ยืนยันว่า 500 ไม่เผย URI
  - Option: ทำ login (A) / ไม่ทำแต่อธิบายความเสี่ยง (B)
  - Decision: B และระบุว่าถ้าเปิดร้านจริงต้องป้องกัน `POST /api/menu`, `PATCH/DELETE /api/orders` ก่อน
  - Verification: checklist 9 ข้อผ่าน; ส่ง `{"$ne": ""}` และ `unitPrice` มาเอง → 422
- Lesson: security คืออธิบายความเสี่ยงได้พร้อมหลักฐาน ไม่ใช่เพิ่มฟีเจอร์ให้เยอะ
- Tags: security, owasp, secrets
- RAG ready: true

## LJ-012: Smoke test ที่จับปัญหาได้จริง

- Week: 12
- Topic: npm scripts, smoke test, CI
- Problem: ต้องเปิด server แล้ว curl เองทุกครั้งว่ายังใช้ได้ไหม
- Bad prompt: เขียน test
- Improved prompt: ช่วยเขียน scripts/smoke-test.js ที่เปิด API Lab 10 จริง แล้วตรวจ /health, GET /api/menu, POST ที่ผิด 2 แบบ และ build React ถ้าพังให้ exit 1 และบอกวิธีทำให้มันพังโดยตั้งใจเพื่อพิสูจน์ว่าจับได้
- Reasoning:
  - Evidence: รอบแรกตอนปิด DB สคริปต์ crash ด้วย stack trace อ่านไม่รู้เรื่อง
  - Decision: ถ้า health ไม่ผ่านให้หยุดและบอก "check MongoDB is running"
  - Verification: DB ปิด → FAIL + exit 1; DB เปิด → 5/5 PASS; จำลอง CI บน clone ใหม่ผ่าน
- Lesson: test ที่ดีต้องลองให้มันพังด้วย ไม่ใช่ดูแค่ว่าผ่าน
- Tags: testing, smoke-test, ci
- RAG ready: true

## LJ-013: Docker กับ 127.0.0.1

- Week: 13
- Topic: Docker Compose, networking, healthcheck
- Problem: กล่อง web เรียก api ไม่ได้ และ api หา MongoDB ไม่เจอ
- Bad prompt: docker ไม่ทำงาน
- Improved prompt: ใน docker compose กล่อง web (nginx) proxy /api ไป api:3001 แต่ได้ 502 ส่วน Express ฟังที่ 127.0.0.1 ช่วยอธิบายว่า 127.0.0.1 ในกล่องหมายถึงอะไร และควรแก้ที่ไหนโดยไม่ทำให้ตอนรันบนเครื่องเปิดกว้างเกิน
- Reasoning:
  - Evidence: `server.js` ฟังที่ `127.0.0.1` ซึ่งในกล่องคือกล่องตัวเอง
  - Decision: env `HOST` ค่าเริ่มต้น `127.0.0.1` บนเครื่อง และ `0.0.0.0` ใน compose; DB ใช้ชื่อ service `db`
  - Verification: db/api/web healthy, `:8080/health` 200, `down`/`up` แล้วออร์เดอร์ยังอยู่
- Lesson: ใน compose เรียกกันด้วยชื่อ service ไม่ใช่ `127.0.0.1`
- Tags: docker, compose, networking
- RAG ready: true

## LJ-014: ถาม AI ให้ตรวจงานให้ครบ

- Week: 15
- Topic: prompt, verification, AI review
- Problem: อยากรู้ว่างานครบทุก lab หรือยัง
- Bad prompt: อันนี้คือทั้งหมดช่วยดูดิว่ามันครบจริงเหรอของผม
- Improved prompt: นี่คือ zip ของ repo lab ทั้งหมด (Lab 1–16) และ repo coffee-shop-app ของผม ช่วยทำตาราง lab ละ 1 แถว: ครบ / บางส่วน / ขาด พร้อมชื่อไฟล์ที่เป็นหลักฐาน และห้ามแก้โค้ดจนกว่าผมจะตรวจ
- Reasoning:
  - Evidence: คำถามแรกไม่บอกว่าเทียบกับอะไร AI ต้องเดาว่า "ครบ" แปลว่าอะไร
  - Decision: ระบุแหล่งเทียบ รูปแบบผล และขอบเขต
  - Verification: ได้ตาราง Lab 1–16 พบว่า Lab 1–9 ครบ ขาดหลักฐานเล็กน้อยใน Lab 6/8 และยังไม่เริ่ม Lab 10–16
- Lesson: prompt ที่ดีบอก "เทียบกับอะไร, อยากได้ผลแบบไหน, ห้ามทำอะไร"
- Tags: prompt, ai, review
- RAG ready: true

## LJ-015: ไม่รับคำแนะนำ AI ที่ไม่ตรงกับชิ้นงานที่ต้องส่ง

- Week: 15
- Topic: AI suggestion, decision from requirements
- Problem: AI แนะนำให้ทำ Lab 10–16 เฉพาะใน repo `dti201-bookstore` ตามคู่มือ Lab 10 แล้วให้ร้านกาแฟจบที่ Lab 9
- Rejected AI suggestion: ร้านกาแฟหยุดที่ Lab 9
- Evidence: ชิ้นงานที่ต้องส่งของผมคือร้านกาแฟ 1 ชิ้น ถ้าร้านกาแฟไม่มีฐานข้อมูล, security, test, Docker ก็ไม่ใช่งานเต็ม
- Bad prompt: ทำต่อให้หน่อย
- Improved prompt: ชิ้นงานที่ต้องส่งคือร้านกาแฟ 1 ชิ้น ช่วยทำ Lab 10–16 ใน coffee-shop-app โดยใช้แบบเดียวกับที่ทำใน bookstore แยก commit ทีละ Lab และไม่ทับโฟลเดอร์ของ Lab 09
- Decision: ทำร้านกาแฟให้ครบ Lab 1–16 (โฟลเดอร์ใหม่ `10-mongodb-coffee-api/`, `infra/`, `scripts/`) และเก็บ bookstore ไว้ตามคู่มือด้วย
- Verification: README มีตาราง Lab 1–16 ครบในร้านกาแฟ; smoke test และ Docker ผ่าน
- Lesson: AI ไม่รู้ว่างานไหนคือชิ้นที่อาจารย์ตรวจถ้าเราไม่บอก ต้องบอกเป้าหมายจริงก่อน
- Tags: ai, decision, rejected-suggestion
- RAG ready: true

## LJ-016: บั๊กยอดเงินที่เจอจากการอ่าน ER

- Week: 15
- Topic: data model, price snapshot, testing
- Problem: Lab 09 คิดยอดออร์เดอร์จากราคาเมนูปัจจุบัน ถ้าร้านขึ้นราคา ยอดของออร์เดอร์เก่าจะเปลี่ยนตาม
- Bad prompt: ER คืออะไร
- Improved prompt: ใน ER ร้านหนังสือ ORDER_ITEM เก็บ unit_price แยกจาก BOOK ร้านกาแฟของผมควรเก็บราคาตอนสั่งในออร์เดอร์ด้วยไหม ช่วยเขียน test ที่พิสูจน์ว่าขึ้นราคาลาเต้แล้วยอดออร์เดอร์เก่าไม่เปลี่ยน
- Reasoning:
  - Evidence: `OrderList.tsx` เดิมคำนวณ `drink.price * quantity`
  - Decision: API คัดลอก `unitPrice` จากเมนูตอนสร้างออร์เดอร์ client ส่งราคาเองไม่ได้ React ใช้ `order.unitPrice`
  - Verification: integration test ขึ้นราคา 55 → 60 แล้วออร์เดอร์เก่ายังเป็น 55
- Lesson: ข้อมูลที่ "ต้องไม่เปลี่ยนตาม" ให้คัดลอกเก็บ ข้อมูลที่ใช้ร่วมกันให้อ้าง id
- Tags: er, data-model, bug
- RAG ready: true
