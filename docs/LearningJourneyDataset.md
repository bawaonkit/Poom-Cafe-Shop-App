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
