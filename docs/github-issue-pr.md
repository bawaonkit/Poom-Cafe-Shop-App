# ร่าง Issue และ Pull Request สำหรับ Lab 12

คัดลอกไปวางบน GitHub ตอนสร้าง issue/PR จริง

## Issue

**Title:** Add smoke test and CI for Poom Café API

**Body:**

ตอนนี้ต้องเปิด server แล้วลอง curl เองทุกครั้งว่ายังใช้ได้ไหม ถ้าลืมลอง อาจ merge โค้ดที่ทำให้ API เปิดไม่ขึ้น

สิ่งที่ต้องการ:
- [ ] `npm run smoke` ตรวจ `/health`, `GET /api/menu`, invalid POST และ frontend build
- [ ] npm scripts ที่ราก repo (`dev`, `build`, `test`, `seed`, `smoke`)
- [ ] GitHub Actions รัน test + smoke ทุก PR

## Branch

```bash
git switch -c feat/smoke-test-ci
```

## Pull Request

**Title:** feat: add smoke test, root scripts and CI

**Body:**

Closes #1

### ทำอะไร
- เพิ่ม `scripts/smoke-test.js` เปิด API จริงแล้วตรวจ 5 ข้อ
- เพิ่ม `package.json` ที่ราก repo พร้อม scripts รวม
- เพิ่ม `.github/workflows/ci.yml` รัน test, integration test, seed และ smoke กับ MongoDB ชั่วคราว

### ตรวจอย่างไร
- `npm run smoke` → All 5 smoke checks passed
- หยุด MongoDB แล้วรัน smoke → FAIL และ exit code 1
- `npm test` → pass 7/7 + 6/6

### สิ่งที่ reviewer ควรดู
- smoke test ใช้ port 3101 เพื่อไม่ชนกับ `npm run dev` (3001)
