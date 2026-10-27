# Lab 05 — Async JavaScript, Promise และ JSON CRUD (Poom Café)

เซิร์ฟเวอร์ Node.js ล้วน (ไม่ต้อง `npm install`) เสิร์ฟหน้าเว็บและ API

```bash
cd 05-api-async-crud
npm start          # http://127.0.0.1:3000
npm run reset      # ล้าง data/orders.json
```

> หนังสือใช้ NPS API เป็นตัวอย่าง READ จาก API ภายนอก งานนี้เปลี่ยน domain เป็นร้านกาแฟ
> จึงใช้ `/api/menu` เป็น resource แบบอ่านอย่างเดียวแทน และไม่มี API key ที่ต้องเก็บใน `.env`

| Intent | Method + endpoint | Success |
|---|---|---|
| Health | `GET /health` | 200 |
| Read menu | `GET /api/menu?category=coffee` | 200 `{ total, data }` |
| Create | `POST /api/orders` | 201 + `Location` |
| Read list | `GET /api/orders` | 200 array |
| Read one | `GET /api/orders/:id` | 200 / 404 |
| Update | `PATCH /api/orders/:id` (`quantity`, `comment`) | 200 / 422 |
| Delete | `DELETE /api/orders/:id` | 204 / 404 |
