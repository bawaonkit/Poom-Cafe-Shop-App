// Lab 05 — local lab server ของ Poom Café
// เสิร์ฟหน้าเว็บจาก public/ และมี API สองชุด:
//   GET  /api/menu                อ่านเมนู (read-only)
//   CRUD /api/orders              ออร์เดอร์ที่เขียนลง data/orders.json
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { extname, join } from "node:path";

const port = Number(process.env.PORT ?? 3000);
const root = new URL(".", import.meta.url).pathname;
const ordersFile = join(root, "data/orders.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};

function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...headers });
  res.end(JSON.stringify(body, null, 2));
}

function sendProblem(res, status, title, errors) {
  res.writeHead(status, { "Content-Type": "application/problem+json; charset=utf-8" });
  res.end(JSON.stringify({ type: "about:blank", title, status, ...(errors && { errors }) }));
}

async function readJsonFile(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function readBody(req) {
  let text = "";
  for await (const chunk of req) text += chunk;
  return text ? JSON.parse(text) : {};
}

const TEMPERATURES = ["hot", "iced", "frappe"];

function validateOrder(input, menu, { partial = false } = {}) {
  const errors = {};
  if (!partial || "customerName" in input) {
    const name = String(input.customerName ?? "").trim();
    if (name.length < 2) errors.customerName = ["ชื่อลูกค้าอย่างน้อย 2 ตัวอักษร"];
  }
  if (!partial || "menuId" in input) {
    if (!menu.some((item) => item.id === input.menuId)) errors.menuId = ["ไม่พบเมนูนี้"];
  }
  if (!partial || "quantity" in input) {
    const q = input.quantity;
    if (!Number.isInteger(q) || q < 1 || q > 10) errors.quantity = ["จำนวนต้องเป็นจำนวนเต็ม 1–10"];
  }
  if (!partial || "temperature" in input) {
    if (!TEMPERATURES.includes(input.temperature)) {
      errors.temperature = ["เลือกแบบ hot, iced หรือ frappe"];
    }
  }
  if ("comment" in input && typeof input.comment !== "string") {
    errors.comment = ["หมายเหตุต้องเป็นข้อความ"];
  }
  return errors;
}

async function handleApi(req, res, url) {
  const menu = await readJsonFile(join(root, "data/menu.json"));

  if (url.pathname === "/api/menu" && req.method === "GET") {
    const category = url.searchParams.get("category");
    const data = category ? menu.filter((item) => item.category === category) : menu;
    return sendJson(res, 200, { total: data.length, data });
  }

  if (url.pathname === "/api/orders") {
    const orders = await readJsonFile(ordersFile);
    if (req.method === "GET") return sendJson(res, 200, orders);
    if (req.method === "POST") {
      const input = await readBody(req);
      const errors = validateOrder(input, menu);
      if (Object.keys(errors).length) return sendProblem(res, 422, "Invalid order", errors);
      const now = new Date().toISOString();
      const order = {
        id: randomUUID(),
        customerName: input.customerName.trim(),
        menuId: input.menuId,
        quantity: input.quantity,
        temperature: input.temperature,
        comment: (input.comment ?? "").trim(),
        createdAt: now,
        updatedAt: now,
      };
      orders.push(order);
      await writeFile(ordersFile, JSON.stringify(orders, null, 2) + "\n");
      return sendJson(res, 201, order, { Location: `/api/orders/${order.id}` });
    }
  }

  const match = url.pathname.match(/^\/api\/orders\/([^/]+)$/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    const orders = await readJsonFile(ordersFile);
    const index = orders.findIndex((order) => order.id === id);
    if (index === -1) return sendProblem(res, 404, "Order not found");

    if (req.method === "GET") return sendJson(res, 200, orders[index]);
    if (req.method === "PATCH") {
      const input = await readBody(req);
      const allowed = ["quantity", "temperature", "comment"];
      const changes = Object.fromEntries(Object.entries(input).filter(([key]) => allowed.includes(key)));
      const errors = validateOrder(changes, menu, { partial: true });
      if (Object.keys(errors).length) return sendProblem(res, 422, "Invalid order", errors);
      orders[index] = { ...orders[index], ...changes, updatedAt: new Date().toISOString() };
      await writeFile(ordersFile, JSON.stringify(orders, null, 2) + "\n");
      return sendJson(res, 200, orders[index]);
    }
    if (req.method === "DELETE") {
      orders.splice(index, 1);
      await writeFile(ordersFile, JSON.stringify(orders, null, 2) + "\n");
      res.writeHead(204);
      return res.end();
    }
  }

  return sendProblem(res, 404, "Endpoint not found");
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname === "/health") {
      return sendJson(res, 200, { status: "ok", service: "poom-cafe-api-lab" });
    }
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);

    const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (!(file in { "index.html": 1, "app.js": 1, "style.css": 1 })) {
      return sendProblem(res, 404, "Not found");
    }
    const content = await readFile(join(root, "public", file));
    res.writeHead(200, { "Content-Type": MIME[extname(file)] });
    res.end(content);
  } catch (error) {
    if (error instanceof SyntaxError) return sendProblem(res, 400, "Invalid JSON");
    console.error(error);
    sendProblem(res, 500, "Internal server error");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Poom Café API lab: http://127.0.0.1:${port}`);
});
