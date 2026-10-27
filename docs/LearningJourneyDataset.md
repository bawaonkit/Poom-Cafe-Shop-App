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
