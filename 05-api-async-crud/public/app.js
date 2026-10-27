// Lab 05 — Async JavaScript, Promise และ JSON CRUD

// ---------- Checkpoint 1: async trace ----------
const traceOutput = document.querySelector("#trace-output");

function log(message) {
  console.log(message);
  const item = document.createElement("li");
  item.textContent = message;
  traceOutput.appendChild(item);
}

document.querySelector("#run-trace").addEventListener("click", async () => {
  traceOutput.replaceChildren();
  log("1 synchronous start");
  setTimeout(() => log("5 timer task"), 0);
  Promise.resolve().then(() => log("3 Promise microtask"));
  queueMicrotask(() => log("4 queueMicrotask"));
  log("2 synchronous end");
  await new Promise((resolve) => setTimeout(resolve, 30));
  log("6 continuation after await");
});

// ---------- Checkpoint 3: fetch pipeline กลาง ----------
async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const responseText = await response.text();
  const isJson = response.headers.get("content-type")?.includes("json");
  const body = responseText && isJson ? JSON.parse(responseText) : responseText || null;

  if (!response.ok) {
    const error = new Error(body?.title ?? `HTTP ${response.status}`);
    error.status = response.status;
    error.body = body;
    throw error;
  }

  return body;
}

function setStatus(element, state, message) {
  element.dataset.state = state;
  element.textContent = message;
}

function describeError(error) {
  if (error.status) {
    const fields = error.body?.errors ? Object.values(error.body.errors).flat().join(", ") : "";
    return `HTTP ${error.status}: ${error.message}${fields ? ` — ${fields}` : ""}`;
  }
  return `เชื่อมต่อ server ไม่ได้ (${error.message})`;
}

// ---------- Checkpoint 4: READ เมนู และ JSON → DOM ----------
const menuStatus = document.querySelector("#menu-status");
const menuList = document.querySelector("#menu-list");
const menuSelect = document.querySelector("#menu-id");
let menu = [];

function renderMenu(items) {
  menuList.replaceChildren(
    ...items.map((item) => {
      const li = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = `${item.nameTh} (${item.name}) — ${item.price} บาท`;
      const description = document.createElement("p");
      // ห้ามส่งข้อความจาก API เข้า innerHTML; ใช้ textContent และมีข้อความ fallback
      description.textContent = item.description || "ยังไม่มีคำอธิบายเมนูนี้";
      li.append(title, description);
      return li;
    }),
  );
}

async function loadMenu() {
  const category = document.querySelector("#category").value;
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  setStatus(menuStatus, "loading", "กำลังโหลดเมนู…");
  menuList.replaceChildren();
  try {
    const result = await requestJson(`/api/menu${query}`);
    if (result.data.length === 0) {
      setStatus(menuStatus, "empty", "ไม่มีเมนูในหมวดนี้");
      return;
    }
    renderMenu(result.data);
    setStatus(menuStatus, "success", `พบ ${result.total} เมนู`);
    if (!category) {
      menu = result.data;
      menuSelect.replaceChildren(
        ...menu.map((item) => new Option(`${item.nameTh} (${item.price} บาท)`, item.id)),
      );
    }
  } catch (error) {
    setStatus(menuStatus, "error", describeError(error));
  }
}

document.querySelector("#load-menu").addEventListener("click", loadMenu);

// ---------- Checkpoint 5–6: CRUD ออร์เดอร์ ----------
const orderForm = document.querySelector("#order-form");
const orderStatus = document.querySelector("#order-status");
const orderList = document.querySelector("#order-list");

function menuName(menuId) {
  return menu.find((item) => item.id === menuId)?.nameTh ?? menuId;
}

function renderOrders(orders) {
  if (orders.length === 0) {
    orderList.replaceChildren();
    setStatus(orderStatus, "empty", "ยังไม่มีออร์เดอร์");
    return;
  }
  orderList.replaceChildren(
    ...orders.map((order) => {
      const li = document.createElement("li");
      const text = document.createElement("p");
      text.textContent = `${order.customerName}: ${menuName(order.menuId)} (${order.temperature ?? "-"}) x ${order.quantity}${
        order.comment ? ` (${order.comment})` : ""
      }`;

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "secondary";
      editButton.textContent = "PATCH จำนวน";
      editButton.addEventListener("click", () => updateOrder(order));

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "danger";
      deleteButton.textContent = "DELETE";
      deleteButton.addEventListener("click", () => deleteOrder(order.id));

      li.append(text, editButton, " ", deleteButton);
      return li;
    }),
  );
  setStatus(orderStatus, "success", `มี ${orders.length} ออร์เดอร์`);
}

async function loadOrders() {
  setStatus(orderStatus, "loading", "กำลังโหลดออร์เดอร์…");
  try {
    renderOrders(await requestJson("/api/orders"));
  } catch (error) {
    setStatus(orderStatus, "error", describeError(error));
  }
}

orderForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(orderForm);
  const payload = {
    customerName: String(formData.get("customerName") ?? ""),
    menuId: String(formData.get("menuId") ?? ""),
    quantity: Number(formData.get("quantity")),
    temperature: String(formData.get("temperature") ?? ""),
    comment: String(formData.get("comment") ?? ""),
  };
  setStatus(orderStatus, "loading", "กำลังส่งออร์เดอร์…");
  try {
    await requestJson("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    orderForm.reset();
    await loadOrders();
  } catch (error) {
    // เก็บค่าที่กรอกไว้ ให้ผู้ใช้แก้แล้วส่งใหม่ได้
    setStatus(orderStatus, "error", describeError(error));
  }
});

async function updateOrder(order) {
  const answer = prompt("จำนวนแก้วใหม่ (1–10)", String(order.quantity));
  if (answer === null) return;
  try {
    await requestJson(`/api/orders/${encodeURIComponent(order.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: Number(answer) }),
    });
    await loadOrders();
  } catch (error) {
    setStatus(orderStatus, "error", describeError(error));
  }
}

async function deleteOrder(id) {
  try {
    await requestJson(`/api/orders/${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadOrders();
  } catch (error) {
    setStatus(orderStatus, "error", describeError(error));
  }
}

// โหลดเมนูและออร์เดอร์พร้อมกัน; allSettled ทำให้ส่วนหนึ่งยังแสดงได้แม้อีกส่วนล้มเหลว
Promise.allSettled([loadMenu(), loadOrders()]);
