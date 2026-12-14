// Smoke test (Lab 12): เปิดร้านจริงหนึ่งรอบแล้วลองของสำคัญ 5 อย่าง ถ้าข้อไหนพังให้จบด้วย exit code 1
// ใช้ 10-mongodb-coffee-api/.env ตัวเดียวกับ npm run dev (หรือ MONGODB_URI จาก environment ใน CI)
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const API_DIR = '10-mongodb-coffee-api';
const port = process.env.SMOKE_PORT ?? '3101';
const base = `http://127.0.0.1:${port}`;
const envFile = existsSync(`${API_DIR}/.env`) ? ['--env-file=.env'] : [];
const results = [];

function check(name, ok, detail = '') {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

function run(command, args, cwd) {
  return new Promise(resolve => {
    const child = spawn(command, args, { cwd, stdio: 'ignore', shell: process.platform === 'win32' });
    child.on('exit', code => resolve(code));
  });
}

const api = spawn(process.execPath, [...envFile, 'src/server.js'], {
  cwd: API_DIR,
  env: { ...process.env, PORT: port },
  stdio: 'ignore',
});

try {
  let up = false;
  for (let i = 0; i < 40 && !up; i++) {
    await new Promise(r => setTimeout(r, 250));
    up = await fetch(`${base}/health`).then(r => r.ok, () => false);
  }
  check('backend start + GET /health', up, up ? '' : 'API did not start: check MongoDB is running and 10-mongodb-coffee-api/.env');
  if (!up) throw new Error('stop');

  const list = await fetch(`${base}/api/menu?limit=5`);
  const body = list.ok ? await list.json() : {};
  check('GET /api/menu', list.status === 200 && Array.isArray(body.data), `status ${list.status}, ${body.data?.length ?? 0} drinks`);

  const post = body => fetch(`${base}/api/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  const broken = await post('{');
  check('invalid POST (broken JSON) -> 400', broken.status === 400, `status ${broken.status}`);
  const invalid = await post(JSON.stringify({ customerName: 'P', quantity: 0 }));
  check('invalid POST (bad fields) -> 422', invalid.status === 422, `status ${invalid.status}`);

  const buildCode = await run('npm', ['run', 'build'], 'coffee-shop-react');
  check('frontend build', buildCode === 0, `exit ${buildCode}`);
} catch (error) {
  if (error.message !== 'stop') check('unexpected error', false, error.message);
} finally {
  api.kill();
}

const failed = results.filter(ok => !ok).length;
console.log(failed ? `\n${failed} check(s) failed` : `\nAll ${results.length} smoke checks passed`);
process.exitCode = failed ? 1 : 0;
