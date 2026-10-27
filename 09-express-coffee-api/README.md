# Lab 09 — Express API ของ Poom Café

```bash
npm install
npm run dev      # http://localhost:3001 (watch mode)
npm test         # automated tests ด้วย node:test
```

## ข้อตกลง API

| คำขอ | ผลสำเร็จ | กรณีอื่น |
|---|---|---|
| `GET /health` | 200 `{status, service}` | — |
| `GET /api/menu?limit=1&offset=0` | 200 `{data, pagination}` | 422 query ผิด |
| `GET /api/menu/:id` | 200 `{data}` | 422 ID ผิดรูป; 404 ไม่พบ |
| `POST /api/menu` | 201 `{data}` + `Location` | 400 JSON พัง; 422 ฟิลด์ผิด; 409 ชื่อซ้ำ |
| `GET /api/orders` | 200 `{data}` | — |
| `POST /api/orders` | 201 `{data}` + `Location` | 422 |
| `PATCH /api/orders/:id` | 200 `{data}` | 404 / 422 |
| `DELETE /api/orders/:id` | 204 | 404 / 422 |
| endpoint อื่น | — | 404 problem JSON |

ข้อผิดพลาดใช้ `application/problem+json` และ `requestId` ใน body ตรงกับ header `X-Request-Id`

ข้อมูลเก็บในหน่วยความจำ (`src/menu.js`) restart แล้วสิ่งที่เพิ่มจะหาย
