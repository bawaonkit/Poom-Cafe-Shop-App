# Poom Café — React + Vite (Lab 06–07)

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # ตรวจ TypeScript + สร้าง dist/
```

ส่วนสั่งเครื่องดื่มเรียก API ผ่าน Vite proxy (`vite.config.ts`) ให้เปิด API server ใน terminal อีกหน้าก่อน:

```bash
cd ../05-api-async-crud && npm start   # port 3000
```

- `src/types.ts` — type `Drink`, `Order`
- `src/data/drinks.ts` — ข้อมูลเมนูตั้งต้น
- `src/components/` — `MenuPage`, `DrinkFilters`, `DrinkList`, `DrinkCard`, `OrderPage`, `OrderForm`, `OrderList`
- `src/services/orderApi.ts` — service layer เรียก API
