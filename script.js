// Lab 04 — ทำให้ฟอร์มสั่งเครื่องดื่มทำงาน (ยังไม่มี backend)
const form = document.querySelector(".order-form");
const errorBox = document.querySelector("#form-error");
const orderList = document.querySelector("#order-list");
const emptyText = document.querySelector("#order-empty");

const PRICES = {
  Americano: 45,
  Latte: 55,
  Mocha: 60,
  "Matcha Latte": 65,
};

const orders = [];

function renderOrders() {
  orderList.innerHTML = "";
  emptyText.hidden = orders.length > 0;

  for (const order of orders) {
    const item = document.createElement("li");
    const total = order.quantity * PRICES[order.menuItem];
    // ใช้ textContent เพื่อไม่ให้ข้อความที่ผู้ใช้พิมพ์กลายเป็น HTML
    item.textContent = `${order.customerName}: ${order.menuItem} x ${order.quantity} = ${total} บาท`;
    if (order.comment) {
      item.textContent += ` (${order.comment})`;
    }
    orderList.appendChild(item);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const customerName = String(formData.get("customerName") || "").trim();
  const menuItem = String(formData.get("menuItem") || "");
  const quantity = Number(formData.get("quantity"));
  const comment = String(formData.get("comment") || "").trim();

  if (customerName.length < 2) {
    errorBox.textContent = "กรุณากรอกชื่อลูกค้าอย่างน้อย 2 ตัวอักษร";
    return;
  }

  if (!(menuItem in PRICES)) {
    errorBox.textContent = "กรุณาเลือกเครื่องดื่ม";
    return;
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    errorBox.textContent = "จำนวนแก้วต้องเป็นจำนวนเต็ม 1–10";
    return;
  }

  orders.push({
    id: crypto.randomUUID(),
    customerName,
    menuItem,
    quantity,
    comment,
    createdAt: new Date().toISOString(),
  });

  errorBox.textContent = "";
  form.reset();
  renderOrders();
});

renderOrders();
