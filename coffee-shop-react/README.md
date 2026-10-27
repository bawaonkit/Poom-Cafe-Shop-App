# Poom Café — React + Vite (Lab 06–09)

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # ตรวจ TypeScript + สร้าง dist/
```

ตั้งแต่ Lab 09 หน้าเว็บโหลดเมนูและออร์เดอร์จาก Express API ผ่าน Vite proxy (`vite.config.ts`)
ให้เปิด API ใน terminal อีกหน้าก่อน:

```bash
cd ../09-express-coffee-api && npm run dev   # port 3001
```

(ใน Lab 07 proxy ชี้ไปที่ `05-api-async-crud` port 3000 ดูได้จาก commit ของ Lab 07)

- `src/types.ts` — type `Drink`, `Order`
- `src/components/` — `MenuPage`, `DrinkFilters`, `DrinkList`, `DrinkCard`, `OrderPage`, `OrderForm`, `OrderList`, `AddDrinkForm`
- `src/services/` — `http.ts` (requestJson + ApiError), `menuApi.ts`, `orderApi.ts`
