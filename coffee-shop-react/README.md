# Poom Café — React + Vite (Lab 06–10)

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # ตรวจ TypeScript + สร้าง dist/
```

ตั้งแต่ Lab 09 หน้าเว็บโหลดเมนูและออร์เดอร์จาก Express API ผ่าน Vite proxy (`vite.config.ts`)
ให้เปิด API ใน terminal อีกหน้าก่อน (ตั้งแต่ Lab 10 ใช้ API ใน `10-mongodb-coffee-api`):

```bash
cd ../10-mongodb-coffee-api && npm run dev   # port 3001
```

- `src/types.ts` — type `Drink`, `Order`
- `src/components/` — `MenuPage`, `DrinkFilters`, `DrinkList`, `DrinkCard`, `OrderPage`, `OrderForm`, `OrderList`, `AddDrinkForm`, `StaffBar` (ปุ่ม/ช่องใส่ PIN พนักงาน)
- `src/services/` — `http.ts` (requestJson + ApiError), `menuApi.ts`, `orderApi.ts`
