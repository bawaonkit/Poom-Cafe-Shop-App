// เปิดร้าน Poom Café ด้วยคำสั่งเดียว: npm run shop
// เช็ก .env -> docker compose up -> seed เมนู -> บอกที่อยู่หน้าร้าน
import { existsSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const compose = 'docker compose -f infra/docker-compose.yml --env-file .env';
const stop = message => { console.error(`\n❌ ${message}\n`); process.exit(1); };
const run = command => execSync(command, { stdio: 'inherit' });

if (!existsSync('.env')) stop('ยังไม่มีไฟล์ .env ที่ราก repo: คัดลอก .env.example เป็น .env แล้วตั้ง STAFF_PIN');
const env = Object.fromEntries(readFileSync('.env', 'utf8').split('\n')
  .map(line => line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map(m => [m[1], m[2]]));
if (!env.STAFF_PIN || env.STAFF_PIN === 'change-me') stop('ตั้ง STAFF_PIN ใน .env เป็น PIN ของร้านก่อน (ห้ามใช้ change-me)');

try { execSync('docker info', { stdio: 'ignore' }); } catch { stop('Docker ยังไม่ทำงาน: เปิด Docker Desktop ก่อนแล้วลองใหม่'); }

try {
  run(`${compose} up -d --build --wait`);
  run(`${compose} exec -T api node scripts/seed.js`);
} catch { stop('เปิดร้านไม่สำเร็จ ดู log ด้วย: npm run shop:logs'); }

console.log(`\n☕ ร้านเปิดแล้ว: http://localhost:${env.WEB_PORT || 8080}`);
console.log('   ลูกค้าสั่งได้ทันที / พนักงานใส่ PIN ที่หัวเว็บ');
console.log('   ปิดร้าน: npm run shop:stop  (ข้อมูลยังอยู่ เปิดใหม่ได้)\n');
