# Deployment rehearsal — Poom Café

ซ้อม deploy บนเครื่องตัวเองด้วย Docker Compose: กล่อง 3 ใบ คือ `db` (MongoDB), `api` (Express, `10-mongodb-coffee-api`) และ `web` (nginx เสิร์ฟ `coffee-shop-react`)

```text
Browser ──> web :8080 (nginx) ──/api──> api :3001 (Express) ──> db :27017 (MongoDB)
```

## 1. ติดตั้ง

ต้องมี Docker Desktop หรือ Docker Engine (ตรวจด้วย `docker info` และ `docker compose version`)

```bash
cp .env.example .env        # ที่ราก repo แล้วแก้ STAFF_PIN (ห้าม commit .env)
```

ไม่ต้อง `npm install` เอง: Dockerfile รัน `npm ci` ในกล่องให้

## 2. Start

ทางลัด: `npm run shop` ทำสองบรรทัดนี้ให้ (และเช็กว่าตั้ง STAFF_PIN แล้ว)

```bash
docker compose -f infra/docker-compose.yml --env-file .env up -d --build --wait
docker compose -f infra/docker-compose.yml exec api node scripts/seed.js   # ครั้งแรกครั้งเดียว
```

`--wait` รอจน healthcheck ของทุกกล่องผ่าน (`db` ping ได้, `api` ตอบ `/health`)

## 3. Ports

| Service | ในกล่อง | บนเครื่อง | หมายเหตุ |
|---|---|---|---|
| web | 80 | `127.0.0.1:8080` (`WEB_PORT`) | หน้าเว็บ |
| api | 3001 | `127.0.0.1:3001` (`API_PORT`) | เปิดไว้ให้ curl ทดสอบ |
| db | 27017 | ไม่เปิดออกนอก | มีแค่ api ที่คุยได้ |

ผูกกับ `127.0.0.1` เพื่อให้เข้าได้จากเครื่องตัวเองเท่านั้น

## 4. Environment variables

| ชื่อ | ใช้ที่ | ค่าเริ่มต้น | ลับไหม |
|---|---|---|---|
| `MONGODB_URI` | api | `mongodb://db:27017/poom_cafe` (กล่อง db) | **ลับ** ถ้าเป็น Atlas จริง ใส่ใน `.env` เท่านั้น |
| `STAFF_PIN` | api | ไม่มี (ต้องตั้ง ไม่งั้น compose ไม่ยอมเริ่ม) | **ลับ** ใส่ใน `.env` เท่านั้น |
| `PORT` | api | 3001 | ไม่ |
| `HOST` | api | `0.0.0.0` ในกล่อง (`127.0.0.1` ตอนรันบนเครื่อง) | ไม่ |
| `API_PORT`, `WEB_PORT` | compose | 3001, 8080 | ไม่ |

ข้อสังเกต: ในกล่องใช้ชื่อ `db` ไม่ใช่ `127.0.0.1` เพราะ `127.0.0.1` ในกล่อง api หมายถึงกล่อง api เอง

## 5. Health check

```bash
docker compose -f infra/docker-compose.yml ps      # ทุกกล่องต้อง healthy
curl http://127.0.0.1:8080/health                   # ผ่าน nginx → api
curl "http://127.0.0.1:8080/api/menu?limit=1"       # อ่านจาก MongoDB ได้
```

ผลซ้อมจริง (2026-12-14): `db`, `api`, `web` healthy ทั้งหมด, `/health` → 200, หน้าเว็บ → 200, seed → `Menu items: 5`, สั่งออร์เดอร์ผ่าน :8080 → 201 ([ภาพ](../docs/screenshots/lab13-docker-web.png))
ปิดด้วย `down` แล้ว `up` ใหม่ ออร์เดอร์ยังอยู่ เพราะเก็บใน volume `poom_cafe_data`

## 6. CORS เมื่อ deploy

nginx ส่ง `/api` ต่อให้ api ภายใน หน้าเว็บกับ API จึงอยู่ origin เดียวกัน (`:8080`) ไม่ต้องเปิด CORS ถ้าวันหนึ่งแยก frontend ไปอยู่คนละโดเมน ต้องอนุญาตเฉพาะโดเมนนั้น ไม่ใช้ `*`

## 7. หยุด

```bash
docker compose -f infra/docker-compose.yml down       # หยุดและลบกล่อง ข้อมูลยังอยู่ใน volume
```

ห้ามใช้ `down -v` ถ้าไม่ตั้งใจลบข้อมูลทั้งหมด

ถ้าพัง ดู [rollback.md](rollback.md)
