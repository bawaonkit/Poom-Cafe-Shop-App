# Rollback — ถ้า deploy แล้วพัง

Rollback = ถอยกลับไปใช้เวอร์ชันล่าสุดที่รู้ว่าใช้ได้ เหมือน Poom Café เปลี่ยนสูตรใหม่แล้วลูกค้าบ่น ก็กลับไปใช้สูตรเดิมก่อน แล้วค่อยแก้สูตรใหม่ทีหลัง

## ก่อน deploy ทุกครั้ง

```bash
git tag deploy-$(date +%Y%m%d-%H%M)      # จดว่าเวอร์ชันที่กำลังจะขึ้นคือ commit ไหน
docker compose -f infra/docker-compose.yml exec db mongodump --archive=/data/db/backup.archive   # สำรองข้อมูล
```

## สัญญาณว่าต้อง rollback

- `docker compose ps` มีกล่องไม่ healthy เกิน 2 นาที
- `curl http://127.0.0.1:8080/health` ไม่ได้ 200
- `npm run smoke` FAIL

## ขั้นตอน

1. ดูสาเหตุก่อน 1 นาที: `docker compose -f infra/docker-compose.yml logs --tail=60 api`
2. กลับไปโค้ดเวอร์ชันที่ใช้ได้:
   ```bash
   git tag --list 'deploy-*'            # หา tag ก่อนหน้า
   git switch --detach deploy-YYYYMMDD-HHMM
   ```
3. build และเปิดใหม่:
   ```bash
   docker compose -f infra/docker-compose.yml --env-file .env up -d --build --wait
   ```
4. ตรวจ health check ตาม DEPLOYMENT.md ข้อ 5 และ `npm run smoke`
5. ถ้าข้อมูลเสียด้วย (เช่น migration ผิด) ค่อยคืนข้อมูล:
   ```bash
   docker compose -f infra/docker-compose.yml exec db mongorestore --archive=/data/db/backup.archive --drop
   ```
6. กลับมา `main` แล้วแก้บั๊กบน branch ใหม่ ผ่าน PR + CI ก่อน deploy อีกรอบ

## สิ่งที่ไม่ทำ

- ไม่ `down -v` (ลบ volume = ข้อมูลหายถาวร)
- ไม่แก้โค้ดสด ๆ บนเครื่องที่ deploy
